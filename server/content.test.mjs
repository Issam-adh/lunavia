import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {makeSite} from './app.mjs';
import {database} from './sqlite.mjs';
const pair={fr:'Le monde',ar:'العالم',groups:['Accueil']};pair.id=JSON.stringify([pair.fr,pair.ar]);
const site=makeSite({catalog:[pair],page:s=>s,asset:()=>new Response('static')});
const origin='https://lunavia.test',api='/api/lunavia/admin/';
function setup(){return {DB:database(':memory:'),LUNAVIA_ADMIN_USER:'example',LUNAVIA_ADMIN_PASSWORD:randomBytes(20).toString('hex')};}
function call(env,path,body,{cookie='',identity='owner',from=origin}={}){
 const headers={'Origin':from,'Content-Type':'application/json','Cookie':cookie};if(identity)headers['oai-authenticated-user-id']=identity;
 return site.fetch(new Request(origin+path,{method:body===undefined?'GET':'POST',headers,body:body===undefined?undefined:JSON.stringify(body)}),env);
}
async function login(env){
 const r=await call(env,api+'login',{username:env.LUNAVIA_ADMIN_USER,password:env.LUNAVIA_ADMIN_PASSWORD});assert.equal(r.status,200);
 const value=r.headers.get('set-cookie');assert.match(value,/HttpOnly/);assert.match(value,/Secure/);assert.match(value,/SameSite=Strict/);return value.split(';')[0];
}
test('private sessions and sign-in rate limit',async()=>{
 const e=setup();assert.equal((await call(e,'/admin',undefined,{identity:''})).status,403);assert.equal(await(await call(e,'/admin')).text(),'login');
 for(const endpoint of ['draft','publish','credentials','logout'])assert.equal((await call(e,api+endpoint,{})).status,401);
 for(let i=0;i<8;i++)assert.equal((await call(e,api+'login',{username:'wrong',password:'wrong'})).status,401);
 assert.equal((await call(e,api+'login',{})).status,429);e.DB.close();
});
test('draft and live content remain separate; bilingual publish is atomic and stale updates fail',async()=>{
 const e=setup(),cookie=await login(e),opts={cookie},edits={[pair.id]:{fr:'Monde',ar:'عالم'}};
 assert.equal(await(await call(e,'/admin',undefined,opts)).text(),'editor');
 assert.equal((await call(e,api+'state',undefined,{cookie,identity:'different'})).status,401);
 assert.equal((await call(e,api+'draft',{revision:0,edits},{cookie,from:'https://another.test'})).status,403);
 assert.equal((await call(e,api+'draft',{revision:0,edits},opts)).status,200);
 assert.deepEqual(await(await call(e,'/api/lunavia/content')).json(),{});
 assert.deepEqual((await(await call(e,api+'state',undefined,opts)).json()).draft,edits);
 assert.equal((await call(e,api+'publish',{revision:0,edits},opts)).status,409);
 assert.equal((await call(e,api+'publish',{revision:1,edits},opts)).status,200);
 assert.deepEqual(await(await call(e,'/api/lunavia/content')).json(),edits);
 assert.equal((await call(e,api+'publish',{revision:2,edits:{unknown:{fr:'x'}}},opts)).status,400);e.DB.close();
});
test('editor can publish after a retired Omra field was saved in an older draft',async()=>{
 const e=setup(),cookie=await login(e),opts={cookie};
 const retiredId=JSON.stringify(['Préparer mon Omra','التحضير لعمرتي']);
 await e.DB.prepare('INSERT INTO lunavia_content(id,draft) VALUES(1,?)').bind(JSON.stringify({[retiredId]:{fr:'Ancien titre'}})).run();
 const state=await(await call(e,api+'state',undefined,opts)).json();
 assert.deepEqual(state.draft,{});
 const current={[pair.id]:{fr:'Le monde vous attend',ar:'العالم بانتظارك'}};
 assert.equal((await call(e,api+'publish',{revision:state.revision,edits:current},opts)).status,200);
 const published=await(await call(e,'/api/lunavia/content')).json();
 assert.deepEqual(published[pair.id],current[pair.id]);
 assert.deepEqual(published[retiredId],{fr:'Ancien titre'});
 assert.equal((await call(e,api+'publish',{revision:1,edits:{invented:{fr:'x'}}},opts)).status,400);
 e.DB.close();
});
test('changing both credentials invalidates all old sessions and the bootstrap password',async()=>{
 const e=setup(),cookie=await login(e),other=await login(e),next=randomBytes(20).toString('hex');
 assert.equal((await call(e,api+'credentials',{current:'invalid',username:'new-editor',password:next},{cookie})).status,403);
 assert.equal((await call(e,api+'credentials',{current:e.LUNAVIA_ADMIN_PASSWORD,username:'new-editor',password:next},{cookie})).status,200);
 assert.equal((await call(e,api+'state',undefined,{cookie:other})).status,401);
 assert.equal((await call(e,api+'login',{username:e.LUNAVIA_ADMIN_USER,password:e.LUNAVIA_ADMIN_PASSWORD})).status,401);
 const r=await call(e,api+'login',{username:'new-editor',password:next});assert.equal(r.status,200);
 const newCookie=r.headers.get('set-cookie').split(';')[0];assert.equal((await call(e,api+'logout',{},{cookie:newCookie})).status,200);
 assert.equal((await call(e,api+'state',undefined,{cookie:newCookie})).status,401);e.DB.close();
});

test('traveler feedback is retained for moderation, is idempotent and only published by an editor',async()=>{
 const e=setup(),cookie=await login(e);
 const b={name:'QA',comment:'Exemple pour ce test local.',rating:4,lang:'fr',consent:true,requestId:crypto.randomUUID()};
 assert.equal((await call(e,'/api/lunavia/reviews',{...b,rating:8})).status,400);
 assert.equal((await call(e,'/api/lunavia/reviews',{...b,consent:false})).status,400);
 assert.equal((await call(e,'/api/lunavia/reviews',b,{identity:''})).status,403);
 assert.equal((await call(e,'/api/lunavia/reviews',b)).status,201);
 assert.equal((await call(e,'/api/lunavia/reviews',b)).status,200);
 const listing=async()=>await (await call(e,'/api/lunavia/community')).json();
 assert.equal((await listing()).reviews.length,0);
 const mod=await (await call(e,api+'community',undefined,{cookie})).json();
 assert.equal(mod.reviews.length,1);const id=mod.reviews[0].id;
 assert.equal((await call(e,api+'review-status',{id,status:'published'})).status,401);
 assert.equal((await call(e,api+'review-status',{id,status:'published'},{cookie})).status,200);
 assert.equal((await listing()).reviews[0].comment,b.comment);
 assert.equal((await call(e,api+'review-status',{id,status:'hidden'},{cookie})).status,200);
 assert.equal((await listing()).reviews.length,0);
 assert.equal((await call(e,api+'social',{instagram:'https://example.com/elsewhere'},{cookie})).status,400);
 assert.equal((await call(e,api+'social',{instagram:'https://instagram.com/local_test'},{cookie})).status,200);
 assert.equal((await listing()).instagram,'https://www.instagram.com/local_test');
 e.DB.close();
});

test('consented media uploads support private publication, local video seeking, and withdrawal',async()=>{
 const e=setup(),cookie=await login(e),contents=new Map();
 e.BUCKET={put(k,v){contents.set(k,new Uint8Array(v));},get(k,{range}){const v=contents.get(k);return v?{body:range?v.slice(range.offset,range.offset+range.length):v}:null;},delete(k){contents.delete(k);}};
 const bytes=new Uint8Array([0,0,0,24,102,116,121,112,105,115,111,109,0,0,0,0]);
 const upload=(consent,fileBytes=bytes)=>{
  const form=new FormData();form.append('file',new Blob([fileBytes],{type:'video/mp4'}),'local.mp4');form.append('fr','Une excursion');form.append('ar','رحلة');if(consent)form.append('consent','yes');
  return site.fetch(new Request(origin+api+'media-upload',{method:'POST',headers:{Origin:origin,Cookie:cookie,'oai-authenticated-user-id':'owner'},body:form}),e);
 };
 assert.equal((await upload(false)).status,400);
 assert.equal((await upload(true,new Uint8Array([1,2,3,4]))).status,400);
 const saved=await upload(true);assert.equal(saved.status,201);const {id}=await saved.json();
 const path='/api/lunavia/media/'+id;
 const list=()=>call(e,'/api/lunavia/community').then(r=>r.json());
 assert.equal((await list()).media[0].ar,'رحلة');
 const partial=await site.fetch(new Request(origin+path,{headers:{Range:'bytes=4-7'}}),e);
 assert.equal(partial.status,206);assert.equal(partial.headers.get('Content-Range'),'bytes 4-7/16');assert.equal(await partial.text(),'ftyp');
 assert.equal((await site.fetch(new Request(origin+path,{headers:{Range:'bytes=20-30'}}),e)).status,416);
 assert.equal((await call(e,api+'media-status',{id,status:'hidden'},{cookie})).status,200);
 assert.equal((await list()).media.length,0);assert.equal((await call(e,path)).status,404);
 e.DB.close();
});

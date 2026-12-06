// Local-only simulation of the VPS static files and authenticated PUT paths.
// It binds to loopback and is never part of the production dist/ output.
import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { existsSync, statSync } from 'node:fs';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join, resolve, sep } from 'node:path';

const root=resolve('dist'),data=resolve(process.env.LUNAVIA_PREVIEW_DATA||'.lunavia-preview');
const port=Number(process.env.PORT||4200);
if(!Number.isInteger(port)||port<1||port>65535)throw Error('Invalid PORT.');
await mkdir(join(data,'images'),{recursive:true});
if(!existsSync(join(data,'site.json')))await writeFile(join(data,'site.json'),await readFile(join(root,'content','site.json')));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.woff':'font/woff','.ico':'image/x-icon','.txt':'text/plain; charset=utf-8'};
const imagePath=/^\/content\/images\/([a-f0-9]{32}\.(?:jpg|png|webp))$/;
function send(res,status,body='',headers={}){res.writeHead(status,{'Cache-Control':'no-store',...headers});res.end(body);}
async function body(req){const chunks=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>3_000_000)throw Error('Too large');chunks.push(chunk);}return Buffer.concat(chunks);}
function validImage(bytes,extension){
 if(extension==='jpg')return bytes.subarray(0,3).equals(Buffer.from([255,216,255]));
 if(extension==='png')return bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
 return bytes.subarray(0,4).toString()==='RIFF'&&bytes.subarray(8,12).toString()==='WEBP';
}
async function replace(path,bytes){const temp=path+'.'+randomUUID()+'.tmp';await writeFile(temp,bytes);await rename(temp,path);}
const server=http.createServer(async(req,res)=>{
 try{
  if(!['127.0.0.1:'+port,'localhost:'+port,'[::1]:'+port].includes(req.headers.host))return send(res,403);
  const uri=new URL(req.url,'http://localhost'),path=decodeURIComponent(uri.pathname);
  if(path.includes('\\')||path.split('/').includes('..')||path.includes('\0'))return send(res,400);
  const match=path.match(/^\/admin\/publish\/images\/([a-f0-9]{32}\.(jpg|png|webp))$/);
  if(req.method==='PUT'&&match){
   const bytes=await body(req);
   if(!bytes.length||bytes.length>2_000_000||!validImage(bytes,match[2]))return send(res,400,'Invalid image');
   const target=join(data,'images',match[1]);
   await replace(target,bytes);return send(res,201);
  }
  if(req.method==='PUT'&&path==='/admin/publish/site.json'){
   const bytes=await body(req);let content;
   try{content=JSON.parse(bytes.toString('utf8'));}catch{return send(res,400,'Invalid JSON');}
   if(content?.version!==1||typeof content.revision!=='string'||!Array.isArray(content.menu)||!Array.isArray(content.gallery))return send(res,400,'Invalid content');
   await replace(join(data,'site.json'),bytes);return send(res,204);
  }
  if(req.method!=='GET'&&req.method!=='HEAD')return send(res,405);
  let file;
  if(path==='/content/site.json')file=join(data,'site.json');
  else if(imagePath.test(path))file=join(data,'images',imagePath.exec(path)[1]);
  else {
   const relative=path.replace(/^\/+/,''),candidate=resolve(root,relative);
   if(candidate!==root&&!candidate.startsWith(root+sep))return send(res,400);
   file=candidate;
   if(path.endsWith('/')||!existsSync(file)||!statSync(file).isFile())file=join(root,relative,'index.html');
   if(!existsSync(file))file=join(root,'index.html');
  }
  if(!existsSync(file))return send(res,404);
  const extension=file.slice(file.lastIndexOf('.'));
  const bytes=await readFile(file);res.writeHead(200,{'Content-Type':types[extension]||'application/octet-stream','Cache-Control':'no-store'});
  res.end(req.method==='HEAD'?undefined:bytes);
 }catch(error){send(res,error?.message==='Too large'?413:500,error?.message==='Too large'?'File too large':'Local preview error');}
});
server.listen(port,'127.0.0.1',()=>{
 console.log(`Lunavia local VPS preview: http://127.0.0.1:${port}/`);
 console.log(`Frontend editor: http://127.0.0.1:${port}/admin/`);
 console.log('Local published content is saved in .lunavia-preview/ (no login on loopback).');
});

// Local-only simulation of the VPS static files and authenticated PUT paths.
// It binds to loopback and is never part of the production dist/ output.
import http from 'node:http';
import { randomUUID, timingSafeEqual } from 'node:crypto';
import { existsSync, statSync } from 'node:fs';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join, resolve, sep } from 'node:path';
import bcrypt from 'bcryptjs';

const root=resolve('dist'),data=resolve(process.env.LUNAVIA_PREVIEW_DATA||'.lunavia-preview');
const port=Number(process.env.PORT||4200);
if(!Number.isInteger(port)||port<1||port>65535)throw Error('Invalid PORT.');
const username='admin',password=process.env.LUNAVIA_ADMIN_PASSWORD||'admin';
await mkdir(join(data,'images'),{recursive:true});
if(!existsSync(join(data,'site.json')))await writeFile(join(data,'site.json'),await readFile(join(root,'content','site.json')));
const authFile=join(data,'editor.htpasswd');
const firstRun=!existsSync(authFile);
if(firstRun)await writeFile(authFile,`admin:${bcrypt.hashSync(password,12)}\n`,{mode:0o600});
const hashFormat=/^admin:(\$2[aby]\$12\$[./A-Za-z0-9]{53})\n$/;
const savedHash=hashFormat.exec(await readFile(authFile,'utf8'));
if(!savedHash)throw Error('Local editor password file is invalid.');
let currentHash=savedHash[1];
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.woff':'font/woff','.ico':'image/x-icon','.txt':'text/plain; charset=utf-8'};
const imagePath=/^\/content\/images\/([a-f0-9]{32}\.(?:jpg|png|webp))$/;
function send(res,status,body='',headers={}){res.writeHead(status,{'Cache-Control':'no-store',...headers});res.end(body);}
function authorized(req){
 const header=req.headers.authorization;
 if(typeof header!=='string'||!header.startsWith('Basic '))return false;
 let supplied;
 try{supplied=Buffer.from(header.slice(6),'base64').toString('utf8');}catch{return false;}
 const separator=supplied.indexOf(':');if(separator<0)return false;
 const user=Buffer.from(supplied.slice(0,separator)),expected=Buffer.from(username);
 return user.length===expected.length&&timingSafeEqual(user,expected)&&bcrypt.compareSync(supplied.slice(separator+1),currentHash);
}
function requireLogin(res){send(res,401,'Editor login required',{'WWW-Authenticate':'Basic realm="Lunavia editor", charset="UTF-8"'});}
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
  if((path==='/admin'||path.startsWith('/admin/'))&&!authorized(req))return requireLogin(res);
  if(path==='/admin')return send(res,301,'',{'Location':'/admin/'});
  if(req.method==='PUT'&&path==='/admin/publish/password'){
   const bytes=await body(req);
   if(bytes.length>1000)return send(res,413);
   const replacement=hashFormat.exec(bytes.toString('utf8'));
   if(!replacement)return send(res,400,'Invalid password file');
   await replace(authFile,bytes);currentHash=replacement[1];return send(res,204);
  }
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
  if(path.startsWith('/admin/publish/'))return send(res,405);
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
 console.log(`Local editor username: ${username}`);
 if(firstRun)console.log(`Local editor password: ${password}`);
 else console.log('Local editor password: admin on first run, or your changed password');
 console.log('Local published content is saved in .lunavia-preview/.');
});
server.on('error',error=>{
 if(error.code==='EADDRINUSE')console.error(`Port ${port} is already in use. Stop the other preview or set a different PORT.`);
 else console.error(error);
 process.exitCode=1;
});

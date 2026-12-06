import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TravelStore } from './store';
import { emptyContent, imageSlots, isAsset, menuDefaults, parseContent, priceSlots, type GalleryImage, type MenuEntry, type SiteContent, type Translation } from './site-content';

type CatalogRow={id:string;fr:string;ar:string;groups:string[]};
type DraftRecord={id:'draft';baseRevision:string;content:SiteContent};
function editorDb():Promise<IDBDatabase>{
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open('lunavia-static-editor',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('records',{keyPath:'id'});
  request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);
 });
}
async function draftRecord():Promise<DraftRecord|null>{
 const db=await editorDb();return new Promise((resolve,reject)=>{
  const tx=db.transaction('records','readonly'),request=tx.objectStore('records').get('draft');
  request.onsuccess=()=>resolve(request.result??null);request.onerror=()=>reject(request.error);
  tx.oncomplete=()=>db.close();
 });
}
async function storeDraft(record:DraftRecord):Promise<void>{
 const db=await editorDb();return new Promise((resolve,reject)=>{
  const tx=db.transaction('records','readwrite');tx.objectStore('records').put(record);
  tx.oncomplete=()=>{db.close();resolve();};tx.onerror=()=>{db.close();reject(tx.error);};
 });
}
function imageType(file:File,bytes:Uint8Array){
 const has=(values:number[],at=0)=>values.every((v,i)=>bytes[at+i]===v);
 if(file.type==='image/jpeg'&&has([255,216,255]))return {mime:'image/jpeg',ext:'jpg'};
 if(file.type==='image/png'&&has([137,80,78,71,13,10,26,10]))return {mime:'image/png',ext:'png'};
 if(file.type==='image/webp'&&has([82,73,70,70])&&has([87,69,66,80],8))return {mime:'image/webp',ext:'webp'};
 throw Error('Choisissez une image JPEG, PNG ou WebP valide.');
}
async function toDataUrl(file:File){
 if(file.size<1||file.size>2_000_000)throw Error('Image de 2 Mo maximum.');
 const bytes=new Uint8Array(await file.arrayBuffer()),type=imageType(file,bytes);
 let binary='';for(let i=0;i<bytes.length;i+=16384)binary+=String.fromCharCode(...bytes.subarray(i,i+16384));
 return `data:${type.mime};base64,${btoa(binary)}`;
}
function fromDataUrl(src:string){
 const match=/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(src);
 if(!match)throw Error('Image invalide.');
 const binary=atob(match[2]),bytes=new Uint8Array(binary.length);
 for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
 return {bytes,mime:'image/'+match[1],ext:match[1]==='jpeg'?'jpg':match[1]};
}

@Component({standalone:true,imports:[RouterLink],templateUrl:'./admin.html',styleUrl:'./admin.css'})
export class AdminComponent implements OnInit {
 readonly s=inject(TravelStore);private router=inject(Router);
 readonly imageSlots=imageSlots;readonly priceSlots=priceSlots;readonly menuDefaults=menuDefaults;
 readonly content=signal<SiteContent>(emptyContent());readonly catalog=signal<CatalogRow[]>([]);
 readonly search=signal('');readonly section=signal('all');readonly busy=signal(false);
 readonly message=signal('');readonly error=signal(false);
 readonly sections=computed(()=>[...new Set(this.catalog().flatMap(row=>row.groups))]);
 readonly visibleTexts=computed(()=>this.catalog().filter(row=>(this.section()==='all'||row.groups.includes(this.section()))&&
  (!this.search().trim()||[row.fr,row.ar,this.content().texts[row.id]?.fr,this.content().texts[row.id]?.ar]
   .some(v=>v?.toLocaleLowerCase().includes(this.search().trim().toLocaleLowerCase())))).slice(0,40));
 baseRevision='initial';galleryTrip='tozeur-sahara';galleryFr='';galleryAr='';

 async ngOnInit(){
  try{
   const latest=this.s.siteContent();this.baseRevision=latest.revision;
   const saved=await draftRecord();
   if(saved){this.baseRevision=saved.baseRevision;this.content.set(parseContent(saved.content,true));
    if(saved.baseRevision!==latest.revision)this.notice('Un nouveau contenu a été publié depuis ce brouillon. Rechargez le contenu avant de publier.',true);
   }else this.content.set(structuredClone(latest));
   const response=await fetch('/content-catalog.json',{cache:'no-store'});
   if(response.ok){const rows=await response.json();if(Array.isArray(rows))this.catalog.set(rows);}
  }catch(e){this.notice(this.reason(e),true);}
 }
 private reason(e:unknown){return e instanceof Error?e.message:'Opération impossible.';}
 private notice(text:string,error=false){this.message.set(text);this.error.set(error);}
 private change(update:(value:SiteContent)=>void){const value=structuredClone(this.content());update(value);this.content.set(value);this.notice('Modifications non publiées. Enregistrez le brouillon ou publiez.');}
 menuChange(index:number,field:'fr'|'ar'|'visible',value:string|boolean){this.change(d=>{(d.menu[index] as unknown as Record<string,unknown>)[field]=value;});}
 moveMenu(index:number,delta:number){const next=index+delta;if(next<0||next>=this.content().menu.length)return;
  this.change(d=>{const [item]=d.menu.splice(index,1);d.menu.splice(next,0,item);});}
 priceValue(key:string,lang:'fr'|'ar'){return this.content().prices[key]?.[lang]??'';}
 priceChange(key:string,lang:'fr'|'ar',value:string){this.change(d=>{d.prices[key]??={fr:'',ar:''};d.prices[key][lang]=value;});}
 clearPrice(key:string){this.change(d=>{delete d.prices[key];});}
 imageUrl(key:string,fallback:string){return this.content().images[key]||fallback;}
 async setImage(key:string,file:File|undefined){if(!file)return;
  try{const src=await toDataUrl(file);this.change(d=>{d.images[key]=src;});}catch(e){this.notice(this.reason(e),true);}}
 clearImage(key:string){this.change(d=>{delete d.images[key];});}
 async addGallery(file:File|undefined){
  try{
   if(!file||!this.galleryFr.trim()||!this.galleryAr.trim())throw Error('Ajoutez une image et ses deux légendes.');
   const src=await toDataUrl(file),entry:GalleryImage={id:crypto.randomUUID().replaceAll('-',''),trip:this.galleryTrip,fr:this.galleryFr.trim(),ar:this.galleryAr.trim(),src};
   this.change(d=>{d.gallery.push(entry);});this.galleryFr='';this.galleryAr='';
  }catch(e){this.notice(this.reason(e),true);}
 }
 galleryChange(id:string,lang:'fr'|'ar',value:string){this.change(d=>{const item=d.gallery.find(g=>g.id===id);if(item)item[lang]=value;});}
 removeGallery(id:string){this.change(d=>{d.gallery=d.gallery.filter(item=>item.id!==id);});}
 textValue(row:CatalogRow,lang:'fr'|'ar'){return this.content().texts[row.id]?.[lang]??row[lang];}
 textChange(row:CatalogRow,lang:'fr'|'ar',value:string){this.change(d=>{
  if(value===row[lang]){delete d.texts[row.id]?.[lang];if(d.texts[row.id]&&!Object.keys(d.texts[row.id]).length)delete d.texts[row.id];}
  else{d.texts[row.id]??={};d.texts[row.id][lang]=value;}
 });}
 async saveDraft(){try{const content=parseContent(this.content(),true);await storeDraft({id:'draft',baseRevision:this.baseRevision,content});this.notice('Brouillon enregistré dans ce navigateur.');}catch(e){this.notice(this.reason(e),true);}}
 preview(){try{this.s.previewSiteContent(this.content());void this.router.navigate(['/']);}catch(e){this.notice(this.reason(e),true);}}
 reset(){this.baseRevision=this.s.siteContent().revision;this.content.set(structuredClone(this.s.siteContent()));this.notice('Contenu publié rechargé. Enregistrez le brouillon pour remplacer la copie locale.');}
 async importFile(file:File|undefined){if(!file)return;try{
  if(file.size>24_000_000)throw Error('Fichier trop volumineux.');
  const content=parseContent(JSON.parse(await file.text()),true);this.content.set(content);
  this.baseRevision=this.s.siteContent().revision;this.notice('Fichier importé. Vérifiez le contenu avant de publier.');
 }catch(e){this.notice(this.reason(e),true);}}
 exportFile(){try{
  const content=parseContent(this.content(),true),blob=new Blob([JSON.stringify(content,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='lunavia-site-content.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  this.notice('Copie du contenu téléchargée.');
 }catch(e){this.notice(this.reason(e),true);}}
 async publish(){if(this.busy())return;this.busy.set(true);
  try{
   const draft=parseContent(this.content(),true);
   const latestResponse=await fetch('/content/site.json',{cache:'no-store'});
   if(!latestResponse.ok)throw Error('Impossible de vérifier le contenu en ligne.');
   const latest=parseContent(await latestResponse.json());
   if(latest.revision!==this.baseRevision)throw Error('Le site a changé depuis ce brouillon. Rechargez le contenu avant de publier.');
   const ready=structuredClone(draft),uploaded=new Map<string,string>();
   const upload=async(src:string)=>{
    if(isAsset(src))return src;
    const found=uploaded.get(src);if(found)return found;
    const image=fromDataUrl(src),path=`/content/images/${crypto.randomUUID().replaceAll('-','')}.${image.ext}`;
    const response=await fetch(path.replace('/content/images/','/admin/publish/images/'),{method:'PUT',headers:{'Content-Type':image.mime},body:image.bytes,credentials:'same-origin'});
    if(!response.ok)throw Error('Envoi de l’image refusé (HTTP '+response.status+'). Vérifiez l’accès éditeur du VPS.');
    uploaded.set(src,path);return path;
   };
   this.notice('Envoi des images en cours…');
   for(const key of Object.keys(ready.images))ready.images[key]=await upload(ready.images[key]);
   for(const item of ready.gallery)item.src=await upload(item.src);
   ready.revision=crypto.randomUUID();parseContent(ready);
   this.notice('Publication du contenu en cours…');
   const response=await fetch('/admin/publish/site.json',{method:'PUT',headers:{'Content-Type':'application/json'},
    body:JSON.stringify(ready),credentials:'same-origin'});
   if(!response.ok)throw Error('Publication refusée (HTTP '+response.status+'). Le site précédent reste disponible.');
   const check=await fetch('/content/site.json?verify='+encodeURIComponent(ready.revision),{cache:'no-store'});
   if(!check.ok||(await check.json()).revision!==ready.revision)throw Error('Le serveur n’a pas confirmé le nouveau contenu. Vérifiez la publication.');
   this.baseRevision=ready.revision;this.content.set(ready);this.s.previewSiteContent(ready);
   await storeDraft({id:'draft',baseRevision:ready.revision,content:ready});
   this.notice('Publié. Les visiteurs verront le nouveau contenu au prochain chargement.');
  }catch(e){this.notice(this.reason(e),true);}finally{this.busy.set(false);}
 }
}

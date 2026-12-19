import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import bcrypt from 'bcryptjs';
import { TravelStore } from './store';
import { defaultNews, emptyContent, imageSlots, isAsset, isImageSource, menuDefaults, parseContent, priceSlots, type DestinationEntry, type GalleryImage, type NewsEntry, type SiteContent } from './site-content';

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
 readonly imageSlots=imageSlots.filter(slot=>!slot.key.startsWith('trip:'));
 readonly priceSlots=priceSlots.filter(slot=>!slot.key.startsWith('trip:'));
 readonly categories=this.s.categories.filter(c=>c.id!=='all');
 readonly content=signal<SiteContent>(emptyContent());readonly catalog=signal<CatalogRow[]>([]);
 readonly destinations=computed<DestinationEntry[]>(()=>this.content().destinations??this.s.defaultTrips.map(t=>({...structuredClone(t),visible:true,featured:['tozeur-sahara','istanbul','sidi-bou-said','omra'].includes(t.slug)})));
 readonly news=computed<NewsEntry[]>(()=>this.content().news??defaultNews());
 readonly priceOptions=computed(()=>[...this.destinations().map(d=>({key:'trip:'+d.slug,label:d.name})),...this.priceSlots]);
 readonly selectedSlug=signal('tozeur-sahara');
 readonly selectedDestination=computed(()=>this.destinations().find(d=>d.slug===this.selectedSlug()));
 newName='';newNameAr='';newCountry='';newCountryAr='';
 newNewsTitle='';newNewsTitleAr='';
 readonly search=signal('');readonly section=signal('all');readonly busy=signal(false);
 readonly message=signal('');readonly error=signal(false);
 readonly passwordBusy=signal(false);readonly passwordMessage=signal('');
 oldPassword='';newPassword='';confirmPassword='';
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
   if(!this.destinations().some(d=>d.slug===this.selectedSlug()))this.selectedSlug.set(this.destinations()[0]?.slug??'');
   if(!this.destinations().some(d=>d.slug===this.galleryTrip))this.galleryTrip=this.destinations()[0]?.slug??'';
   const response=await fetch('/content-catalog.json',{cache:'no-store'});
   if(response.ok){const rows=await response.json();if(Array.isArray(rows))this.catalog.set(rows);}
  }catch(e){this.notice(this.reason(e),true);}
 }
 private reason(e:unknown){return e instanceof Error?e.message:'Opération impossible.';}
 private notice(text:string,error=false){this.message.set(text);this.error.set(error);}
 private change(update:(value:SiteContent)=>void){const value=structuredClone(this.content());update(value);this.content.set(value);this.notice('Modifications non publiées. Enregistrez le brouillon ou publiez.');}
 private ensureDestinations(value:SiteContent){value.destinations??=structuredClone(this.destinations());return value.destinations;}
 private ensureNews(value:SiteContent){value.news??=structuredClone(this.news());return value.news;}
 private slug(name:string){return name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60).replace(/-$/,'');}
 addDestination(){
  const name=this.newName.trim(),nameAr=this.newNameAr.trim(),country=this.newCountry.trim(),countryAr=this.newCountryAr.trim();
  const slug=this.slug(name);
  if(!name||!nameAr||!country||!countryAr||!slug){this.notice('Renseignez le nom et le pays en français et en arabe.',true);return;}
  if(this.destinations().some(d=>d.slug===slug)){this.notice('Une destination avec ce nom existe déjà.',true);return;}
  if(this.destinations().length>=80){this.notice('Limite de 80 destinations atteinte.',true);return;}
  const entry:DestinationEntry={slug,name,nameAr,country,countryAr,tagline:'',taglineAr:'',description:'',descriptionAr:'',
   image:'/images/desert.jpg',category:'sahara',days:null,icon:'sun',itinerary:[],visible:false,featured:false};
  this.change(d=>{this.ensureDestinations(d).push(entry);});this.selectedSlug.set(slug);this.galleryTrip=slug;
  this.newName='';this.newNameAr='';this.newCountry='';this.newCountryAr='';
  this.notice('Destination créée comme brouillon masqué. Complétez les descriptions et la photo avant de publier.');
 }
 destinationChange(slug:string,field:keyof DestinationEntry,value:string|boolean){this.change(d=>{
  const item=this.ensureDestinations(d).find(t=>t.slug===slug);if(!item)return;
  (item as unknown as Record<string,unknown>)[field]=value;
  if(field==='category')item.icon=({sahara:'sun',culture:'compass',adventure:'spark',spirituel:'kaaba',sea:'sun'} as Record<string,string>)[String(value)]||'compass';
 });}
 destinationDays(slug:string,value:string){this.change(d=>{const item=this.ensureDestinations(d).find(t=>t.slug===slug);if(item)item.days=value===''?null:Number(value);});}
 async destinationImage(slug:string,file:File|undefined){await this.setImage('trip:'+slug,file);}
 moveDestination(slug:string,delta:number){const index=this.destinations().findIndex(t=>t.slug===slug),next=index+delta;
  if(next<0||next>=this.destinations().length)return;
  this.change(d=>{const entries=this.ensureDestinations(d),[item]=entries.splice(index,1);entries.splice(next,0,item);});
 }
 removeDestination(slug:string){const entry=this.destinations().find(t=>t.slug===slug);if(!entry)return;
  if(!confirm(`Supprimer « ${entry.name} » du site et sa galerie ? Cette action reste dans le brouillon jusqu’à la publication.`))return;
  this.change(d=>{d.destinations=this.ensureDestinations(d).filter(t=>t.slug!==slug);
   delete d.images['trip:'+slug];delete d.prices['trip:'+slug];d.gallery=d.gallery.filter(g=>g.trip!==slug);
  });
  this.selectedSlug.set(this.destinations()[0]?.slug??'');this.galleryTrip=this.destinations()[0]?.slug??'';
 }
 addStep(slug:string){this.change(d=>{const item=this.ensureDestinations(d).find(t=>t.slug===slug);
  if(item&&item.itinerary.length<12)item.itinerary.push({title:'',titleAr:'',text:'',textAr:''});});}
 stepChange(slug:string,index:number,field:'title'|'titleAr'|'text'|'textAr',value:string){this.change(d=>{
  const item=this.ensureDestinations(d).find(t=>t.slug===slug);if(item?.itinerary[index])item.itinerary[index][field]=value;
 });}
 removeStep(slug:string,index:number){this.change(d=>{this.ensureDestinations(d).find(t=>t.slug===slug)?.itinerary.splice(index,1);});}
 menuChange(index:number,field:'fr'|'ar'|'visible',value:string|boolean){this.change(d=>{(d.menu[index] as unknown as Record<string,unknown>)[field]=value;});}
 moveMenu(index:number,delta:number){const next=index+delta;if(next<0||next>=this.content().menu.length)return;
  this.change(d=>{const [item]=d.menu.splice(index,1);d.menu.splice(next,0,item);});}
 priceValue(key:string,lang:'fr'|'ar'){return this.content().prices[key]?.[lang]??'';}
 priceChange(key:string,lang:'fr'|'ar',value:string){this.change(d=>{d.prices[key]??={fr:'',ar:''};d.prices[key][lang]=value;});}
 clearPrice(key:string){this.change(d=>{delete d.prices[key];});}
 addNews(){
  if(!this.newNewsTitle.trim()||!this.newNewsTitleAr.trim()){this.notice('Indiquez le titre en français et en arabe.',true);return;}
  if(this.news().length>=20){this.notice('Limite de 20 actualités atteinte.',true);return;}
  const entry:NewsEntry={id:crypto.randomUUID().replaceAll('-',''),kind:'',kindAr:'',fr:this.newNewsTitle.trim(),ar:this.newNewsTitleAr.trim(),
   when:'',whenAr:'',desc:'',descAr:'',source:'',image:'/images/tozeur.webp',visible:false,featured:false};
  this.change(d=>{this.ensureNews(d).push(entry);});this.newNewsTitle='';this.newNewsTitleAr='';
  this.notice('Actualité créée et masquée. Complétez les deux langues avant de la rendre visible.');
 }
 newsChange(id:string,field:keyof NewsEntry,value:string|boolean){this.change(d=>{
  const item=this.ensureNews(d).find(n=>n.id===id);if(item)(item as unknown as Record<string,unknown>)[field]=value;
 });}
 async newsImage(id:string,file:File|undefined){if(!file)return;
  try{const src=await toDataUrl(file);this.newsChange(id,'image',src);}catch(e){this.notice(this.reason(e),true);}}
 moveNews(id:string,delta:number){const index=this.news().findIndex(n=>n.id===id),next=index+delta;
  if(index<0||next<0||next>=this.news().length)return;
  this.change(d=>{const entries=this.ensureNews(d),[item]=entries.splice(index,1);entries.splice(next,0,item);});
 }
 removeNews(id:string){const entry=this.news().find(item=>item.id===id);if(!entry||!confirm(`Supprimer « ${entry.fr} » ?`))return;
  this.change(d=>{d.news=this.ensureNews(d).filter(item=>item.id!==id);});}
 async changePassword(){
  if(this.passwordBusy())return;
  if(this.newPassword.length<12||this.newPassword.length>128||this.newPassword===this.oldPassword||this.newPassword!==this.confirmPassword){
   this.passwordMessage.set('Choisissez un nouveau mot de passe différent, de 12 à 128 caractères, et confirmez-le.');return;
  }
  if(!this.oldPassword){this.passwordMessage.set('Indiquez le mot de passe actuel.');return;}
  this.passwordBusy.set(true);this.passwordMessage.set('Mise à jour du mot de passe…');
  try{
   const hash=await bcrypt.hash(this.newPassword,12);
   const bytes=new TextEncoder().encode('admin:'+this.oldPassword);
   let binary='';for(const byte of bytes)binary+=String.fromCharCode(byte);
   const response=await fetch('/admin/publish/password',{method:'PUT',credentials:'same-origin',
    headers:{Authorization:'Basic '+btoa(binary),'Content-Type':'text/plain; charset=utf-8'},body:'admin:'+hash+'\n'});
   if(!response.ok)throw Error('Changement refusé (HTTP '+response.status+'). Vérifiez le mot de passe actuel et la configuration du VPS.');
   this.passwordMessage.set('Mot de passe modifié. À la prochaine demande de connexion, utilisez admin et le nouveau mot de passe.');
   this.oldPassword='';this.newPassword='';this.confirmPassword='';
  }catch(e){this.passwordMessage.set(this.reason(e));}
  finally{this.passwordBusy.set(false);}
 }
 contactChange(field:'phonePrimary'|'phoneSecondary'|'whatsappNumber'|'email',value:string){this.change(d=>{d.contact[field]=value;});}
 hoursChange(lang:'fr'|'ar',value:string){this.change(d=>{d.contact.hours[lang]=value;});}
 imageUrl(key:string,fallback:string){return this.content().images[key]||fallback;}
 async setImage(key:string,file:File|undefined){if(!file)return;
  try{const src=await toDataUrl(file);this.change(d=>{d.images[key]=src;});}catch(e){this.notice(this.reason(e),true);}}
 clearImage(key:string){this.change(d=>{delete d.images[key];});}
 async addGallery(file:File|undefined){
  try{
   if(!this.destinations().some(d=>d.slug===this.galleryTrip))throw Error('Choisissez une destination existante.');
   if(this.content().gallery.length>=30)throw Error('La galerie est limitée à 30 photos.');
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
 async reset(){try{
  const response=await fetch('/content/site.json',{cache:'no-store'});if(!response.ok)throw Error('Contenu publié indisponible.');
  const latest=parseContent(await response.json());this.baseRevision=latest.revision;this.content.set(latest);this.s.previewSiteContent(latest);
  this.selectedSlug.set(this.destinations()[0]?.slug??'');this.galleryTrip=this.destinations()[0]?.slug??'';
  this.notice('Contenu publié rechargé. Enregistrez le brouillon pour remplacer la copie locale.');
 }catch(e){this.notice(this.reason(e),true);}}
 async importFile(file:File|undefined){if(!file)return;try{
  if(file.size>24_000_000)throw Error('Fichier trop volumineux.');
  const content=parseContent(JSON.parse(await file.text()),true);this.content.set(content);
  this.baseRevision=this.s.siteContent().revision;
  this.selectedSlug.set(this.destinations()[0]?.slug??'');this.galleryTrip=this.destinations()[0]?.slug??'';
  this.notice('Fichier importé. Vérifiez le contenu avant de publier.');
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
    if(isAsset(src)||isImageSource(src))return src;
    const found=uploaded.get(src);if(found)return found;
    const image=fromDataUrl(src),path=`/content/images/${crypto.randomUUID().replaceAll('-','')}.${image.ext}`;
    const response=await fetch(path.replace('/content/images/','/admin/publish/images/'),{method:'PUT',headers:{'Content-Type':image.mime},body:image.bytes,credentials:'same-origin'});
    if(!response.ok)throw Error('Envoi de l’image refusé (HTTP '+response.status+'). Vérifiez l’accès éditeur du VPS.');
    uploaded.set(src,path);return path;
   };
   this.notice('Envoi des images en cours…');
   for(const key of Object.keys(ready.images))ready.images[key]=await upload(ready.images[key]);
   for(const item of ready.gallery)item.src=await upload(item.src);
   for(const item of ready.destinations??[])item.image=await upload(item.image);
   for(const item of ready.news??[])item.image=await upload(item.image);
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

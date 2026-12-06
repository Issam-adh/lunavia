export type Translation = { fr: string; ar: string };
export type MenuId = 'home' | 'destinations' | 'tunisie' | 'international' | 'services' | 'agence' | 'contact';
export type MenuEntry = Translation & { id: MenuId; visible: boolean };
export type GalleryImage = Translation & { id: string; trip: string; src: string };
export interface SiteContent {
 version: 1; revision: string; menu: MenuEntry[];
 prices: Record<string, Translation>; images: Record<string, string>;
 gallery: GalleryImage[]; texts: Record<string, Partial<Translation>>;
}
export const menuDefaults: MenuEntry[] = [
 {id:'home',fr:'Accueil',ar:'الرئيسية',visible:true},
 {id:'destinations',fr:'Destinations',ar:'الوجهات',visible:true},
 {id:'tunisie',fr:'Tunisie',ar:'تونس',visible:true},
 {id:'international',fr:'International',ar:'رحلات دولية',visible:true},
 {id:'services',fr:'Nos services',ar:'خدماتنا',visible:true},
 {id:'agence',fr:'L’agence',ar:'الوكالة',visible:true},
 {id:'contact',fr:'Demander un devis',ar:'طلب عرض سعر',visible:true}
];
export const menuPaths: Record<MenuId,{path:string;fragment?:string}> = {
 home:{path:'/'},destinations:{path:'/destinations'},tunisie:{path:'/tunisie'},
 international:{path:'/international'},services:{path:'/',fragment:'services'},
 agence:{path:'/agence'},contact:{path:'/contact'}
};
export const imageSlots = [
 {key:'hero',label:'Accueil · image principale',fallback:'/images/desert.jpg'},
 {key:'region:tunisie',label:'Accueil · Tunisie',fallback:'/images/chebika.webp'},
 {key:'region:international',label:'Accueil · International',fallback:'/images/cappadocia.jpg'},
 {key:'guide:tunisie',label:'Guide · Tunisie',fallback:'/images/tozeur.webp'},
 {key:'guide:international',label:'Guide · International',fallback:'/images/istanbul.jpg'},
 {key:'trip:omra',label:'Voyage · Omra',fallback:'/images/umrah.jpg'},
 {key:'trip:tozeur-sahara',label:'Voyage · Tozeur',fallback:'/images/desert.jpg'},
 {key:'trip:istanbul',label:'Voyage · Istanbul',fallback:'/images/istanbul.jpg'},
 {key:'trip:sidi-bou-said',label:'Voyage · Sidi Bou Saïd',fallback:'/images/sidi-bou-said.jpg'},
 {key:'trip:cappadoce',label:'Voyage · Cappadoce',fallback:'/images/cappadocia.jpg'}
] as const;
export const priceSlots = [
 {key:'trip:omra',label:'Voyage · Omra'},
 {key:'trip:tozeur-sahara',label:'Voyage · Tozeur et Sahara'},
 {key:'trip:istanbul',label:'Voyage · Istanbul'},
 {key:'trip:sidi-bou-said',label:'Voyage · Sidi Bou Saïd'},
 {key:'trip:cappadoce',label:'Voyage · Cappadoce'},
 {key:'offer:0',label:'Offre · Oasis et dunes de Tozeur'},
 {key:'offer:1',label:'Offre · Hammamet'},
 {key:'offer:2',label:'Offre · Istanbul'}
] as const;
export const emptyContent=():SiteContent=>({version:1,revision:'initial',menu:menuDefaults.map(item=>({...item})),prices:{},images:{},gallery:[],texts:{}});
const asset=/^\/content\/images\/[a-f0-9]{32}\.(?:jpg|png|webp)$/;
const draftImage=/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
export const isAsset=(src:unknown,draft=false)=>typeof src==='string'&&(asset.test(src)||(draft&&src.length<=2_800_000&&draftImage.test(src)));
const string=(v:unknown,max:number)=>typeof v==='string'&&v.trim().length>0&&v.trim().length<=max;
export function parseContent(value:unknown,draft=false):SiteContent {
 if(!value||typeof value!=='object'||Array.isArray(value)||JSON.stringify(value).length>24_000_000)throw Error('Fichier de contenu invalide.');
 const v=value as Record<string,unknown>,result=emptyContent();
 if(v.version!==1||typeof v.revision!=='string'||!/^[a-zA-Z0-9-]{1,64}$/.test(v.revision))throw Error('Version de contenu invalide.');
 result.revision=v.revision;
 if(!Array.isArray(v.menu)||v.menu.length!==menuDefaults.length)throw Error('Menu incomplet.');
 const ids=new Set<string>();
 result.menu=v.menu.map((entry:unknown)=>{
  const m=entry as MenuEntry;
  if(!m||!menuDefaults.some(item=>item.id===m.id)||ids.has(m.id)||typeof m.visible!=='boolean'||!string(m.fr,50)||!string(m.ar,50))throw Error('Entrée de menu invalide.');
  ids.add(m.id);return {id:m.id,fr:m.fr.trim(),ar:m.ar.trim(),visible:m.visible};
 });
 if(!result.menu.some(m=>m.id==='home'&&m.visible))throw Error('L’accueil doit rester visible.');
 if(!v.prices||typeof v.prices!=='object'||Array.isArray(v.prices))throw Error('Prix invalides.');
 for(const [key,p] of Object.entries(v.prices as Record<string,Translation>)){
  if(!priceSlots.some(slot=>slot.key===key)||!p||!string(p.fr,100)||!string(p.ar,100))throw Error('Prix invalide : '+key);
  result.prices[key]={fr:p.fr.trim(),ar:p.ar.trim()};
 }
 if(!v.images||typeof v.images!=='object'||Array.isArray(v.images))throw Error('Images invalides.');
 for(const [key,src] of Object.entries(v.images as Record<string,unknown>)){
  if(!imageSlots.some(slot=>slot.key===key)||!isAsset(src,draft))throw Error('Image invalide : '+key);
  result.images[key]=src as string;
 }
 if(!Array.isArray(v.gallery)||v.gallery.length>30)throw Error('Galerie invalide.');
 const galleryIds=new Set<string>();
 result.gallery=v.gallery.map((entry:unknown)=>{
  const g=entry as GalleryImage;
  if(!g||typeof g.id!=='string'||!/^[a-f0-9]{32}$/.test(g.id)||galleryIds.has(g.id)||
    !imageSlots.some(slot=>slot.key==='trip:'+g.trip)||!isAsset(g.src,draft)||!string(g.fr,160)||!string(g.ar,160))throw Error('Photo de galerie invalide.');
  galleryIds.add(g.id);return {id:g.id,trip:g.trip,src:g.src,fr:g.fr.trim(),ar:g.ar.trim()};
 });
 if(!v.texts||typeof v.texts!=='object'||Array.isArray(v.texts)||Object.keys(v.texts).length>600)throw Error('Textes invalides.');
 for(const [key,p] of Object.entries(v.texts as Record<string,Partial<Translation>>)){
  let pair:unknown;try{pair=JSON.parse(key);}catch{throw Error('Clé de texte invalide.');}
  if(!Array.isArray(pair)||pair.length!==2||pair.some(x=>typeof x!=='string'||x.length>3000)||!p||typeof p!=='object'||Array.isArray(p))throw Error('Texte invalide.');
  const safe:Partial<Translation>={};
  for(const lang of ['fr','ar'] as const)if(p[lang]!==undefined){if(!string(p[lang],3000))throw Error('Texte vide.');safe[lang]=p[lang]!.trim();}
  if(Object.keys(safe).length)result.texts[key]=safe;
 }
 return result;
}

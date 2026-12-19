const journal = [
  {id:'festival',kind:'Festival',kindAr:'مهرجان',fr:'Festival international des oasis',ar:'المهرجان الدولي للواحات',when:'22–26 décembre 2026 · Tozeur',whenAr:'22–26 ديسمبر 2026 · توزر',desc:'La 47ᵉ édition met la culture oasienne à l’honneur. Demandez à l’agence le programme détaillé avant d’organiser votre visite.',descAr:'تحتفي الدورة السابعة والأربعون بثقافة الواحات. اطلب البرنامج المفصّل من الوكالة قبل ترتيب زيارتك.',source:'https://www.webmanagercenter.com/2026/11/28/578025/festival-des-oasis-de-tozeur-cinq-jours-de-festivites-du-22-au-26-decembre/'},
  {id:'douz-festival',kind:'Traditions',kindAr:'تقاليد',fr:'Festival international du Sahara',ar:'المهرجان الدولي للصحراء',when:'Décembre 2026 · Douz · dates à confirmer',whenAr:'ديسمبر 2026 · دوز · تُؤكَّد الأيام لاحقاً',desc:'Un rendez-vous autour de la culture nomade, de la poésie populaire et des traditions équestres. Vérifiez le calendrier final avant le départ.',descAr:'موعد مع الثقافة البدوية والشعر الشعبي وتقاليد الفروسية. تحقّق من الروزنامة النهائية قبل السفر.',source:'https://news.gnet.tn/douz-les-preparatifs-de-la-58eme-edition-du-festival-international-du-sahara-demarrent/'},
  {id:'itineraire',kind:'Idée de circuit',kindAr:'فكرة لمسار',fr:'De la palmeraie aux oasis de montagne',ar:'من بساتين النخيل إلى الواحات الجبلية',when:'Tozeur · Chebika · Midès',whenAr:'توزر · الشبيكة · ميداس',desc:'Notre parcours à composer relie les briques du vieux Tozeur, la source de Chebika et les falaises de Midès.',descAr:'مسار يمكن تخصيصه يجمع آجر توزر القديمة ومنبع الشبيكة ومنحدرات ميداس.',source:''}
];
export type Translation = { fr: string; ar: string };
export type MenuId = 'home' | 'destinations' | 'tunisie' | 'international' | 'services' | 'agence' | 'contact';
export type MenuEntry = Translation & { id: MenuId; visible: boolean };
export type GalleryImage = Translation & { id: string; trip: string; src: string };
export type NewsEntry = Translation & {
 id:string; kind:string; kindAr:string; when:string; whenAr:string;
 desc:string; descAr:string; source:string; image:string; visible:boolean; featured:boolean;
};
export const defaultNews=():NewsEntry[]=>journal.map(entry=>({...entry,
 image:entry.id==='festival'?'/images/medina.webp':'/images/tozeur.webp',
 visible:!['festival','douz-festival'].includes(entry.id),featured:['festival','itineraire'].includes(entry.id)}));
export type ContactSettings = {
 phonePrimary:string; phoneSecondary:string; whatsappNumber:string; email:string;
 hours:Translation;
};
export interface DestinationEntry {
 slug:string; name:string; nameAr:string; country:string; countryAr:string;
 tagline:string; taglineAr:string; description:string; descriptionAr:string;
 image:string; category:string; days:number|null; icon:string;
 aliases?:string[]; itinerary:{title:string;titleAr:string;text:string;textAr:string}[];
 visible:boolean; featured:boolean;
}
export interface SiteContent {
 version: 1; revision: string; menu: MenuEntry[];
 prices: Record<string, Translation>; images: Record<string, string>;
 gallery: GalleryImage[]; texts: Record<string, Partial<Translation>>;
 destinations: DestinationEntry[]|null;
 contact:ContactSettings;
 news:NewsEntry[]|null;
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
export const contactDefaults:ContactSettings={
 phonePrimary:'+216 29 783 093',phoneSecondary:'+216 29 405 483',whatsappNumber:'+216 29 783 093',
 email:'Contact.lunaviatravel@gmail.com',
 hours:{fr:'Contactez l’agence pour les horaires.',ar:'اتصل بالوكالة لمعرفة أوقات العمل.'}
};
export const emptyContent=():SiteContent=>({version:1,revision:'initial',menu:menuDefaults.map(item=>({...item})),prices:{},images:{},gallery:[],texts:{},destinations:null,contact:structuredClone(contactDefaults),news:null});
const asset=/^\/content\/images\/[a-f0-9]{32}\.(?:jpg|png|webp)$/;
const bundledImage=/^\/images\/[a-zA-Z0-9._-]+\.(?:jpg|png|webp)$/;
const draftImage=/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
export const isAsset=(src:unknown,draft=false)=>typeof src==='string'&&(asset.test(src)||(draft&&src.length<=2_800_000&&draftImage.test(src)));
export const isImageSource=(src:unknown,draft=false)=>isAsset(src,draft)||(typeof src==='string'&&bundledImage.test(src));
const string=(v:unknown,max:number)=>typeof v==='string'&&v.trim().length>0&&v.trim().length<=max;
const editable=(v:unknown,max:number,required:boolean)=>typeof v==='string'&&v.trim().length<=max&&(!required||v.trim().length>0);
const phone=(v:unknown,optional=false)=>typeof v==='string'&&(optional&&v.trim()===''||/^\+[1-9](?:[ .-]?\d){7,14}$/.test(v.trim())&&v.replace(/\D/g,'').length<=15);
const safeNewsSource=(value:string)=>{if(!value.trim())return true;try{const url=new URL(value);return url.protocol==='https:'&&!!url.hostname&&!url.username&&!url.password;}catch{return false;}};
const slugPattern=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const categories=new Set(['sahara','culture','adventure','spirituel','sea']);
const icons=new Set(['sun','compass','spark','kaaba']);
export function parseContent(value:unknown,draft=false):SiteContent {
 if(!value||typeof value!=='object'||Array.isArray(value)||JSON.stringify(value).length>24_000_000)throw Error('Fichier de contenu invalide.');
 const v=value as Record<string,unknown>,result=emptyContent();
 if(v.version!==1||typeof v.revision!=='string'||!/^[a-zA-Z0-9-]{1,64}$/.test(v.revision))throw Error('Version de contenu invalide.');
 result.revision=v.revision;
 if(v.news!==undefined&&v.news!==null){
  if(!Array.isArray(v.news)||v.news.length>20)throw Error('Actualités invalides.');
  const ids=new Set<string>();
  result.news=v.news.map((entry:unknown)=>{
   const n=entry as NewsEntry,required=!draft&&n?.visible;
   if(!n||typeof n.id!=='string'||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(n.id)||n.id.length>60||ids.has(n.id)||
      !editable(n.kind,80,required)||!editable(n.kindAr,80,required)||!editable(n.fr,160,required)||!editable(n.ar,160,required)||
      !editable(n.when,160,required)||!editable(n.whenAr,160,required)||!editable(n.desc,1200,required)||!editable(n.descAr,1200,required)||
      typeof n.source!=='string'||n.source.length>500||!safeNewsSource(n.source)||
      !isImageSource(n.image,draft)||typeof n.visible!=='boolean'||typeof n.featured!=='boolean')
    throw Error('Actualité invalide : '+(n?.id??''));
   ids.add(n.id);
   return {id:n.id,kind:n.kind.trim(),kindAr:n.kindAr.trim(),fr:n.fr.trim(),ar:n.ar.trim(),when:n.when.trim(),whenAr:n.whenAr.trim(),
    desc:n.desc.trim(),descAr:n.descAr.trim(),source:n.source.trim(),image:n.image,visible:n.visible,featured:n.featured};
  });
 }
 if(v.contact!==undefined){
  const c=v.contact as ContactSettings;
  if(!c||typeof c!=='object'||Array.isArray(c)||!phone(c.phonePrimary)||!phone(c.phoneSecondary,true)||
     !phone(c.whatsappNumber)||typeof c.email!=='string'||!/^\S+@\S+\.\S+$/.test(c.email.trim())||c.email.length>254||
     !c.hours||!editable(c.hours.fr,160,draft===false)||!editable(c.hours.ar,160,draft===false))throw Error('Coordonnées de l’agence invalides.');
  result.contact={phonePrimary:c.phonePrimary.trim(),phoneSecondary:c.phoneSecondary.trim(),whatsappNumber:c.whatsappNumber.trim(),
   email:c.email.trim(),hours:{fr:c.hours.fr.trim(),ar:c.hours.ar.trim()}};
 }
 if(!Array.isArray(v.menu)||v.menu.length!==menuDefaults.length)throw Error('Menu incomplet.');
 const ids=new Set<string>();
 result.menu=v.menu.map((entry:unknown)=>{
  const m=entry as MenuEntry;
  if(!m||!menuDefaults.some(item=>item.id===m.id)||ids.has(m.id)||typeof m.visible!=='boolean'||!editable(m.fr,50,!draft)||!editable(m.ar,50,!draft))throw Error('Entrée de menu invalide.');
  ids.add(m.id);return {id:m.id,fr:m.fr.trim(),ar:m.ar.trim(),visible:m.visible};
 });
 if(!result.menu.some(m=>m.id==='home'&&m.visible))throw Error('L’accueil doit rester visible.');
 if(v.destinations!==undefined&&v.destinations!==null){
  if(!Array.isArray(v.destinations)||v.destinations.length>80)throw Error('Liste de destinations invalide.');
  const slugs=new Set<string>();
  result.destinations=v.destinations.map((entry:unknown)=>{
   const d=entry as DestinationEntry;
   if(!d||typeof d.slug!=='string'||d.slug.length>60||!slugPattern.test(d.slug)||slugs.has(d.slug)||
      !editable(d.name,100,!draft&&d.visible)||!editable(d.nameAr,100,!draft&&d.visible)||!editable(d.country,80,!draft&&d.visible)||!editable(d.countryAr,80,!draft&&d.visible)||
      !editable(d.tagline,220,!draft&&d.visible)||!editable(d.taglineAr,220,!draft&&d.visible)||!editable(d.description,3000,!draft&&d.visible)||!editable(d.descriptionAr,3000,!draft&&d.visible)||
      !isImageSource(d.image,draft)||!categories.has(d.category)||!icons.has(d.icon)||
      (d.days!==null&&(!Number.isInteger(d.days)||d.days<1||d.days>60))||
      typeof d.visible!=='boolean'||typeof d.featured!=='boolean'||
      (d.aliases!==undefined&&(!Array.isArray(d.aliases)||d.aliases.length>12||d.aliases.some(a=>!string(a,80))))||
      !Array.isArray(d.itinerary)||d.itinerary.length>12)throw Error('Destination invalide : '+(d?.slug??''));
   slugs.add(d.slug);
   const itinerary=d.itinerary.map(day=>{
    if(!day||!editable(day.title,160,!draft&&d.visible)||!editable(day.titleAr,160,!draft&&d.visible)||!editable(day.text,1500,!draft&&d.visible)||!editable(day.textAr,1500,!draft&&d.visible))throw Error('Étape de voyage invalide : '+d.slug);
    return {title:day.title.trim(),titleAr:day.titleAr.trim(),text:day.text.trim(),textAr:day.textAr.trim()};
   });
   return {slug:d.slug,name:d.name.trim(),nameAr:d.nameAr.trim(),country:d.country.trim(),countryAr:d.countryAr.trim(),
    tagline:d.tagline.trim(),taglineAr:d.taglineAr.trim(),description:d.description.trim(),descriptionAr:d.descriptionAr.trim(),
    image:d.image,category:d.category,days:d.days,icon:d.icon,visible:d.visible,featured:d.featured,
    ...(d.aliases?{aliases:d.aliases.map(a=>a.trim())}:{}),itinerary};
  });
 }
 const allowedTrip=(slug:string)=>result.destinations===null?
  imageSlots.some(slot=>slot.key==='trip:'+slug):result.destinations.some(d=>d.slug===slug);
 if(!v.prices||typeof v.prices!=='object'||Array.isArray(v.prices))throw Error('Prix invalides.');
 for(const [key,p] of Object.entries(v.prices as Record<string,Translation>)){
  if(!(priceSlots.some(slot=>slot.key===key&&!key.startsWith('trip:'))||key.startsWith('trip:')&&allowedTrip(key.slice(5)))||!p||!editable(p.fr,100,!draft)||!editable(p.ar,100,!draft))throw Error('Prix invalide : '+key);
  result.prices[key]={fr:p.fr.trim(),ar:p.ar.trim()};
 }
 if(!v.images||typeof v.images!=='object'||Array.isArray(v.images))throw Error('Images invalides.');
 for(const [key,src] of Object.entries(v.images as Record<string,unknown>)){
  if(!(imageSlots.some(slot=>slot.key===key&&!key.startsWith('trip:'))||key.startsWith('trip:')&&allowedTrip(key.slice(5)))||!isAsset(src,draft))throw Error('Image invalide : '+key);
  result.images[key]=src as string;
 }
 if(!Array.isArray(v.gallery)||v.gallery.length>30)throw Error('Galerie invalide.');
 const galleryIds=new Set<string>();
 result.gallery=v.gallery.map((entry:unknown)=>{
  const g=entry as GalleryImage;
  if(!g||typeof g.id!=='string'||!/^[a-f0-9]{32}$/.test(g.id)||galleryIds.has(g.id)||
    !allowedTrip(g.trip)||!isAsset(g.src,draft)||!editable(g.fr,160,!draft)||!editable(g.ar,160,!draft))throw Error('Photo de galerie invalide.');
  galleryIds.add(g.id);return {id:g.id,trip:g.trip,src:g.src,fr:g.fr.trim(),ar:g.ar.trim()};
 });
 if(!v.texts||typeof v.texts!=='object'||Array.isArray(v.texts)||Object.keys(v.texts).length>600)throw Error('Textes invalides.');
 for(const [key,p] of Object.entries(v.texts as Record<string,Partial<Translation>>)){
  let pair:unknown;try{pair=JSON.parse(key);}catch{throw Error('Clé de texte invalide.');}
  if(!Array.isArray(pair)||pair.length!==2||pair.some(x=>typeof x!=='string'||x.length>3000)||!p||typeof p!=='object'||Array.isArray(p))throw Error('Texte invalide.');
  const safe:Partial<Translation>={};
  for(const lang of ['fr','ar'] as const)if(p[lang]!==undefined){if(!editable(p[lang],3000,!draft))throw Error('Texte vide.');safe[lang]=p[lang]!.trim();}
  if(Object.keys(safe).length)result.texts[key]=safe;
 }
 return result;
}

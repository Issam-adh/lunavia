import { Injectable, signal, effect, computed, Directive, ElementRef, afterNextRender, OnDestroy } from '@angular/core';
import { defaultNews, emptyContent, menuPaths, parseContent, type SiteContent } from './site-content';
export type Lang = 'fr' | 'ar';
export interface Trip {
 slug: string; name: string; nameAr: string; country: string; countryAr: string;
 tagline: string; taglineAr: string; description: string; descriptionAr: string;
 image: string; category: string; days: number|null; icon: string; aliases?: string[];
 itinerary: {title:string; titleAr:string; text:string; textAr:string}[];
}
@Injectable({providedIn:'root'})
export class TravelStore {
 lang = signal<Lang>(this.read('lunavia-lang') === 'ar' ? 'ar' : 'fr');
 favorites = signal<string[]>(this.readList());
 toast = signal('');
 private timer?: ReturnType<typeof setTimeout>;
 constructor(){ effect(()=>{document.documentElement.lang=this.lang();document.documentElement.dir=this.lang()==='ar'?'rtl':'ltr';}); }
 private readonly overrides = signal<Record<string, Partial<Record<Lang,string>>>>({});
 readonly siteContent=signal<SiteContent>(emptyContent());
 async loadSiteContent(){
  try{
   const response=await fetch('/content/site.json',{cache:'no-store',signal:AbortSignal.timeout(6000)});
   if(response.ok)this.siteContent.set(parseContent(await response.json()));
  }catch{ /* The bundled site remains readable if the file is temporarily unavailable. */ }
 }
 previewSiteContent(content:SiteContent){this.siteContent.set(parseContent(content,true));}
 image(slot:string,fallback:string){return this.siteContent().images[slot]||fallback;}
 price(slot:string,fr:string,ar:string){const pair=this.siteContent().prices[slot];return pair?pair[this.lang()]:this.text(fr,ar);}
 menuItems(){return this.siteContent().menu.filter(item=>item.visible).map(item=>({...item,...menuPaths[item.id]}));}
 menuLabel(id:string){const item=this.siteContent().menu.find(entry=>entry.id===id);return item?.[this.lang()]||'';}
 menuVisible(id:string){return this.siteContent().menu.some(item=>item.id===id&&item.visible);}
 galleryFor(trip:string){return this.siteContent().gallery.filter(item=>item.trip===trip);}
 readonly news=computed(()=>{
  const entries=this.siteContent().news??defaultNews();
  return entries.filter(item=>item.visible);
 });
 private readonly activeTrips=computed<Trip[]>(()=>{
  const entries=this.siteContent().destinations;
  return entries===null?this.defaultTrips:entries.filter(item=>item.visible);
 });
 get trips():Trip[]{return this.activeTrips();}
 activeFavoriteCount(){return this.favorites().filter(slug=>this.trips.some(t=>t.slug===slug)).length;}
 featuredTrips(){
  const entries=this.siteContent().destinations;
  if(entries!==null)return entries.filter(item=>item.visible&&item.featured).slice(0,8);
  return ['tozeur-sahara','istanbul','sidi-bou-said','omra'].flatMap(slug=>this.defaultTrips.filter(t=>t.slug===slug));
 }
 async loadPublished(){
  try {
   const response=await fetch('/api/lunavia/content',{cache:'no-store',signal:AbortSignal.timeout(4000)});
   if(response.ok && response.headers.get('content-type')?.includes('application/json')){
    const content=await response.json();
    if(content && typeof content==='object' && !Array.isArray(content))this.overrides.set(content);
   }
  } catch { /* The bundled translations are available offline. */ }
 }
 text(fr:string,ar:string){
  const lang=this.lang(),key=JSON.stringify([fr,ar]),saved=this.siteContent().texts[key]?.[lang]??this.overrides()[key]?.[lang];
  return saved ?? (lang==='fr'?fr:ar);
 }
 setLang(lang:Lang){this.lang.set(lang);try{localStorage.setItem('lunavia-lang',lang);}catch{}}
 private read(key:string){try{return localStorage.getItem(key);}catch{return null;}}
 private readList():string[]{try{const v=JSON.parse(this.read('lunavia-favorites')||'[]');return Array.isArray(v)?v.filter(x=>typeof x==='string'):[];}catch{return [];}}
 toggle(slug:string){
  const exists=this.favorites().includes(slug);
  this.favorites.update(v=>exists?v.filter(x=>x!==slug):[...v,slug]);
  try{localStorage.setItem('lunavia-favorites',JSON.stringify(this.favorites()));}catch{}
  this.toast.set(exists?this.text('Destination retirée des favoris','تمت إزالة الوجهة من المفضلة'):this.text('Destination ajoutée aux favoris','تمت إضافة الوجهة إلى المفضلة'));
  clearTimeout(this.timer);this.timer=setTimeout(()=>this.toast.set(''),2600);
 }
 readonly reviews=signal<{id:string;name:string;rating:number;comment:string;lang:Lang;created:string}[]>([]);
 readonly gallery=signal<{id:string;mime:string;fr:string;ar:string}[]>([]);
 readonly instagram=signal('https://www.instagram.com/lunaviatraveltourism/');
 readonly communityStatus=signal<'loading'|'ready'|'error'>('loading');
 async loadCommunity(){
  this.communityStatus.set('loading');
  try{
   const res=await fetch('/api/lunavia/community',{cache:'no-store',signal:AbortSignal.timeout(6000)});
   if(!res.ok)throw Error();
   const data=await res.json();
   if(!Array.isArray(data.reviews)||!Array.isArray(data.media))throw Error();
   this.reviews.set(data.reviews);this.gallery.set(data.media);this.instagram.set(data.instagram||'https://www.instagram.com/lunaviatraveltourism/');this.communityStatus.set('ready');
  }catch{this.communityStatus.set('error');}
 }
 officeHours(){const hours=this.siteContent().contact.hours;return hours[this.lang()];}
 get agencyEmail(){return this.siteContent().contact.email;}
 get phone(){return this.siteContent().contact.phonePrimary;}
 get phoneSecondary(){return this.siteContent().contact.phoneSecondary;}
 get phoneHref(){return 'tel:+'+this.phone.replace(/\D/g,'');}
 get phoneSecondaryHref(){return 'tel:+'+this.phoneSecondary.replace(/\D/g,'');}
 get whatsapp(){return 'https://wa.me/'+this.siteContent().contact.whatsappNumber.replace(/\D/g,'');}
 facebook='https://www.facebook.com/share/1FRuAoEqbp/';
 agencyMaps='https://maps.app.goo.gl/SWYfZvRjhtC3eXrCA?g_st=ac';
 categories=[{id:'all',fr:'Toutes les envies',ar:'كل التجارب'},{id:'sahara',fr:'Sahara & nature',ar:'الصحراء والطبيعة'},{id:'culture',fr:'Culture & découverte',ar:'الثقافة والاكتشاف'},{id:'adventure',fr:'Aventure',ar:'المغامرة'},{id:'spirituel',fr:'Voyage spirituel',ar:'رحلة روحانية'},{id:'sea',fr:'Bord de mer',ar:'على شاطئ البحر'}];
 readonly defaultTrips:Trip[]=[
  {slug:'omra',name:'Omra à La Mecque',nameAr:'العمرة في مكة المكرمة',country:'Arabie saoudite',countryAr:'المملكة العربية السعودية',tagline:'Un voyage de foi et de recueillement à préparer ensemble.',taglineAr:'رحلة إيمانية للاستعداد لها معًا.',description:'Préparez votre Omra à La Mecque avec Lunavia. Choisissez vos dates et votre durée, puis demandez les possibilités pour les vols, les transferts, les hôtels et les services inclus. Le programme et le tarif sont confirmés sur devis.',descriptionAr:'حضّر رحلتك لأداء العمرة في مكة المكرمة مع لونافيا. حدّد تواريخ السفر والمدة المطلوبة واسأل عن الرحلات الجوية والتنقلات والفنادق والخدمات المشمولة. يُؤكَّد البرنامج والسعر ضمن عرض خاص.',image:'/images/umrah.jpg',category:'spirituel',days:null,icon:'kaaba',aliases:['Umrah','Oumra','Omrah','Makkah','Mecca','مكة'],itinerary:[]},
  {slug:'tozeur-sahara',name:'Tozeur & le Sahara',nameAr:'توزر والصحراء',country:'Tunisie',countryAr:'تونس',tagline:'Là où le temps prend son temps.',taglineAr:'حيث يصبح للوقت معنى آخر.',description:'Des ruelles de la médina aux dunes dorées, imaginez une parenthèse entre oasis, lumière et grands espaces. Une invitation à découvrir le Sud tunisien à votre rythme.',descriptionAr:'من أزقة المدينة العتيقة إلى الكثبان الذهبية، تخيّل رحلة بين الواحات والنور والفضاءات الواسعة. دعوة لاكتشاف الجنوب التونسي على إيقاعك.',image:'/images/desert.jpg',category:'sahara',days:3,icon:'sun',itinerary:[
   {title:'Au rythme de l’oasis',titleAr:'على إيقاع الواحة',text:'Flâner dans les ruelles de Tozeur et prendre le temps de découvrir sa palmeraie.',textAr:'تجوّل في أزقة توزر واكتشف جمال واحة النخيل.'},
   {title:'Une échappée dans le désert',titleAr:'رحلة إلى الصحراء',text:'Imaginer une excursion dans les dunes et un coucher de soleil sur les paysages du Sud.',textAr:'استمتع بفكرة رحلة بين الكثبان وغروب الشمس على مناظر الجنوب.'},
   {title:'Les couleurs du Sud',titleAr:'ألوان الجنوب',text:'Explorer les environs selon vos envies, avant un retour tout en douceur.',textAr:'اكتشف المناطق المحيطة حسب رغباتك قبل العودة بهدوء.'}
  ]},
  {slug:'istanbul',name:'Istanbul',nameAr:'إسطنبول',country:'Turquie',countryAr:'تركيا',tagline:'Deux continents. Mille émotions.',taglineAr:'قارّتان وآلاف المشاعر.',description:'Des rives du Bosphore aux coupoles de la vieille ville, laissez-vous inspirer par une ville qui relie les cultures. Ruelles animées, saveurs nouvelles et horizons à découvrir.',descriptionAr:'من ضفاف البوسفور إلى قباب المدينة القديمة، استلهم رحلتك من مدينة تجمع الثقافات. أزقة نابضة بالحياة ونكهات جديدة وآفاق تنتظر اكتشافك.',image:'/images/istanbul.jpg',category:'culture',days:5,icon:'compass',itinerary:[
   {title:'Premiers regards sur Istanbul',titleAr:'اللقاء الأول مع إسطنبول',text:'S’installer et découvrir le quartier de votre hébergement, au gré des petites rues.',textAr:'استقر في مكان إقامتك واكتشف الحي وأزقته.'},
   {title:'L’histoire au fil des pas',titleAr:'التاريخ مع كل خطوة',text:'Consacrer une journée au patrimoine et aux places emblématiques de la ville.',textAr:'خصص يوماً للتراث وساحات المدينة المميزة.'},
   {title:'Le Bosphore et ses quartiers',titleAr:'البوسفور وأحياؤه',text:'Profiter des vues sur le détroit, puis explorer les quartiers selon vos centres d’intérêt.',textAr:'استمتع بإطلالات المضيق ثم استكشف الأحياء حسب اهتماماتك.'}
  ]},
  {slug:'cappadoce',name:'La Cappadoce',nameAr:'كابادوكيا',country:'Turquie',countryAr:'تركيا',tagline:'Un rêve, les yeux grands ouverts.',taglineAr:'حلم تعيشه بعينين مفتوحتين.',description:'Des vallées sculptées par le temps et des horizons ponctués de montgolfières. Imaginez une escapade où chaque matin ouvre une nouvelle perspective.',descriptionAr:'وديان نحتها الزمن وآفاق تزيّنها المناطيد. تخيّل رحلة يحمل فيها كل صباح منظوراً جديداً.',image:'/images/cappadocia.jpg',category:'adventure',days:4,icon:'spark',itinerary:[
   {title:'Bienvenue en Cappadoce',titleAr:'مرحباً بك في كابادوكيا',text:'Découvrir les premiers panoramas et choisir les expériences qui vous ressemblent.',textAr:'اكتشف المناظر الأولى واختر التجارب التي تناسبك.'},
   {title:'Vallées et villages',titleAr:'الوديان والقرى',text:'Imaginer une journée de découverte entre paysages rocheux et villages de caractère.',textAr:'تخيّل يوماً بين المناظر الصخرية والقرى المميزة.'},
   {title:'Un matin hors du temps',titleAr:'صباح خارج الزمن',text:'Admirer le lever du soleil. Toute activité en montgolfière dépend d’une confirmation et des conditions locales.',textAr:'تأمل شروق الشمس. تتطلب أنشطة المناطيد تأكيداً وتخضع للظروف المحلية.'}
  ]},
  {slug:'sidi-bou-said',name:'Sidi Bou Saïd',nameAr:'سيدي بوسعيد',country:'Tunisie',countryAr:'تونس',tagline:'Une parenthèse en bleu et blanc.',taglineAr:'استراحة بالأزرق والأبيض.',description:'Une lumière méditerranéenne, des portes bleues et des ruelles pleines de charme. Prenez le temps d’imaginer une escapade tournée vers la mer.',descriptionAr:'ضوء متوسطي وأبواب زرقاء وأزقة مفعمة بالسحر. خذ وقتك لتتخيّل رحلة تطل على البحر.',image:'/images/sidi-bou-said.jpg',category:'sea',days:2,icon:'sun',itinerary:[
   {title:'Les ruelles bleues',titleAr:'الأزقة الزرقاء',text:'Se perdre doucement dans les ruelles et découvrir les détails de l’architecture locale.',textAr:'تجوّل بهدوء في الأزقة واكتشف تفاصيل العمارة المحلية.'},
   {title:'L’horizon méditerranéen',titleAr:'الأفق المتوسطي',text:'Prendre une pause face à la mer et prolonger la découverte selon vos envies.',textAr:'استرح أمام البحر وواصل الاكتشاف حسب رغباتك.'}
  ]}
 ];
}
@Directive({selector:'[reveal]',standalone:true})
export class RevealDirective implements OnDestroy {
 private observer?:IntersectionObserver;
 constructor(el:ElementRef<HTMLElement>){afterNextRender(()=>{
  if(matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window))return;
  el.nativeElement.classList.add('reveal-ready');
  this.observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){el.nativeElement.classList.add('is-visible');this.observer?.unobserve(el.nativeElement);}}),{threshold:0.08});
  this.observer.observe(el.nativeElement);
 });}
 ngOnDestroy(){this.observer?.disconnect();}
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultNews, emptyContent, parseContent } from '../src/app/site-content.ts';

test('published content accepts a bilingual menu, price and managed image',()=>{
 const draft=emptyContent();
 draft.menu[1].fr='Voyages';
 draft.prices['trip:omra']={fr:'950 TND',ar:'950 دينار'};
 draft.images.hero='/content/images/0123456789abcdef0123456789abcdef.webp';
 assert.deepEqual(parseContent(draft),draft);
});

test('unpublished image data is valid only in a local draft',()=>{
 const draft=emptyContent();draft.images.hero='data:image/png;base64,AAAA';
 assert.equal(parseContent(draft,true).images.hero,draft.images.hero);
 assert.throws(()=>parseContent(draft),/Image invalide/);
});

test('rejects unsafe images, missing menu items and incomplete prices',()=>{
 const unsafe=emptyContent();unsafe.images.hero='https://untrusted.example/photo.jpg';
 assert.throws(()=>parseContent(unsafe),/Image invalide/);
 const menu=emptyContent();menu.menu=menu.menu.filter(item=>item.id!=='home');
 assert.throws(()=>parseContent(menu),/Menu incomplet/);
 const price=emptyContent();price.prices['trip:omra']={fr:'100 TND',ar:''};
 assert.throws(()=>parseContent(price),/Prix invalide/);
});

const destination=(slug='lisbonne')=>({slug,name:'Lisbonne',nameAr:'لشبونة',country:'Portugal',countryAr:'البرتغال',
 tagline:'Un nouveau voyage.',taglineAr:'رحلة جديدة.',description:'Découvrez la ville avec Lunavia.',descriptionAr:'اكتشف المدينة مع لونافيا.',
 image:'/images/desert.jpg',category:'culture',days:4,icon:'compass',visible:true,featured:true,itinerary:[]});

test('old published content stays valid and falls back to bundled destinations',()=>{
 const old=emptyContent();delete old.destinations;delete old.contact;
 assert.equal(parseContent(old).destinations,null);
 assert.equal(parseContent(old).contact.whatsappNumber,'+216 29 783 093');
});

test('a new hidden destination can be saved incomplete, but cannot go live incomplete',()=>{
 const content=emptyContent();content.destinations=[{...destination(),visible:false,featured:false,tagline:'',taglineAr:'',description:'',descriptionAr:''}];
 assert.equal(parseContent(content,true).destinations[0].visible,false);
 assert.equal(parseContent(content).destinations[0].visible,false);
 content.destinations[0].visible=true;
 assert.equal(parseContent(content,true).destinations[0].visible,true);
 assert.throws(()=>parseContent(content),/Destination invalide/);
});

test('contact settings validate phone, WhatsApp, email and bilingual hours',()=>{
 const content=emptyContent();
 content.contact={phonePrimary:'+216 29 783 093',phoneSecondary:'',whatsappNumber:'+216 29 405 483',email:'hello@example.com',hours:{fr:'Lun.–sam. 9 h–18 h',ar:'الاثنين–السبت 9–18'}};
 assert.deepEqual(parseContent(content).contact,content.contact);
 content.contact.whatsappNumber='https://evil.example/';
 assert.throws(()=>parseContent(content),/Coordonnées/);
 content.contact.whatsappNumber='+216 29 405 483';content.contact.hours.ar='';
 assert.throws(()=>parseContent(content),/Coordonnées/);
});

test('new destinations support their own prices, images and gallery',()=>{
 const content=emptyContent();content.destinations=[destination()];
 content.prices['trip:lisbonne']={fr:'900 TND',ar:'900 دينار'};
 content.images['trip:lisbonne']='/content/images/0123456789abcdef0123456789abcdef.webp';
 content.gallery=[{id:'0123456789abcdef0123456789abcdef',trip:'lisbonne',fr:'Vue de Lisbonne',ar:'منظر لشبونة',src:content.images['trip:lisbonne']}];
 assert.deepEqual(parseContent(content),content);
});

test('removing a destination also requires removing its gallery and price references',()=>{
 const content=emptyContent();content.destinations=[];
 content.prices['trip:omra']={fr:'900 TND',ar:'900 دينار'};
 assert.throws(()=>parseContent(content),/Prix invalide/);
 delete content.prices['trip:omra'];
 content.gallery=[{id:'0123456789abcdef0123456789abcdef',trip:'omra',fr:'Makkah',ar:'مكة',src:'/content/images/0123456789abcdef0123456789abcdef.webp'}];
 assert.throws(()=>parseContent(content),/Photo de galerie invalide/);
 content.gallery=[];assert.deepEqual(parseContent(content).destinations,[]);
});

test('destination slugs must be unique and image sources stay local',()=>{
 const duplicates=emptyContent();duplicates.destinations=[destination(),destination()];
 assert.throws(()=>parseContent(duplicates),/Destination invalide/);
 const unsafe=emptyContent();unsafe.destinations=[{...destination(),image:'https://example.com/remote.jpg'}];
 assert.throws(()=>parseContent(unsafe),/Destination invalide/);
});

test('old content uses news defaults without showing expired events',()=>{
 const old=emptyContent();delete old.news;
 assert.equal(parseContent(old).news,null);
 assert.equal(defaultNews().find(n=>n.id==='festival').visible,false);
 assert.equal(defaultNews().find(n=>n.id==='itineraire').visible,true);
});

test('news can be edited in two languages, but visible incomplete or unsafe entries cannot publish',()=>{
 const content=emptyContent();
 content.news=[{id:'nouvelle',kind:'Voyage',kindAr:'رحلة',fr:'Un circuit',ar:'جولة',when:'Janvier',whenAr:'يناير',
  desc:'Un nouveau parcours.',descAr:'مسار جديد.',source:'https://example.com/news',image:'/images/tozeur.webp',visible:true,featured:true}];
 assert.deepEqual(parseContent(content),content);
 content.news[0].source='javascript:alert(1)';
 assert.throws(()=>parseContent(content),/Actualité invalide/);
 content.news[0].source='';content.news[0].image='https://example.com/a.jpg';
 assert.throws(()=>parseContent(content),/Actualité invalide/);
 content.news[0].image='/images/tozeur.webp';content.news[0].descAr='';
 assert.throws(()=>parseContent(content),/Actualité invalide/);
 content.news[0].visible=false;
 assert.equal(parseContent(content).news[0].visible,false);
});

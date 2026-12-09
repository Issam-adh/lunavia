import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyContent, parseContent } from '../src/app/site-content.ts';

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
 const old=emptyContent();delete old.destinations;
 assert.equal(parseContent(old).destinations,null);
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

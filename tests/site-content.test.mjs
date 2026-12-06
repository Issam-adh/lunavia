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

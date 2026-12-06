import { copyFileSync, mkdirSync, renameSync, rmSync } from 'node:fs';

mkdirSync('dist/content',{recursive:true});
renameSync('dist/server/catalog.json','dist/content-catalog.json');
rmSync('dist/server',{recursive:true,force:true});
rmSync('dist/admin-assets',{recursive:true,force:true});
mkdirSync('dist/admin',{recursive:true});
copyFileSync('dist/index.html','dist/admin/index.html');
console.log('Prepared frontend editor and static content for VPS hosting.');

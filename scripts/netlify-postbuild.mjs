import { rmSync } from 'node:fs';
import './copy-route-entrypoints.mjs';

rmSync('dist/admin-assets', { recursive: true, force: true });
console.log('Removed editor assets from the static Netlify release.');

// One-shot image optimizer: converts public/img/items/*.png -> .webp (400x400, flattened, q78).
// Run once and commit the output. Re-run only when the source images change.
import sharp from 'sharp';
import { readdir } from 'node:fs/promises';
import { join, basename } from 'node:path';

const dir = 'public/img/items';
const files = (await readdir(dir)).filter(f => f.toLowerCase().endsWith('.png'));
const out = [];
for (const f of files) {
  const src = join(dir, f);
  const dst = join(dir, basename(f, '.png') + '.webp');
  const before = (await import('node:fs')).statSync(src).size;
  await sharp(src).resize(400, 400, { fit: 'cover' }).flatten({ background: '#ffffff' }).webp({ quality: 78, effort: 6 }).toFile(dst);
  const after = (await import('node:fs')).statSync(dst).size;
  out.push([f, Math.round(before/1024), Math.round(after/1024)]);
}
let b=0,a=0;
for (const [f,bo,ao] of out){b+=bo;a+=ao;}
out.sort((x,y)=>(x[1]-x[2])-(y[1]-y[2]));
console.log(`Converted ${out.length} PNGs -> WebP. Total ${Math.round(b/1024)}KB -> ${Math.round(a/1024)}KB (${Math.round((1-a/b)*100)}% smaller)`);
console.log('Largest savings:');
for (const [f,bo,ao] of out.slice(0,8)) console.log(`  ${f}: ${bo}KB -> ${ao}KB`);

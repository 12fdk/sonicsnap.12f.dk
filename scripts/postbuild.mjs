// English is the default locale at /. Astro (prefixDefaultLocale:false) only emits
// /en/, so the root page is a copy of /en/index.html: English is fully static, and
// the only locale-relative thing (the footer language switcher) links to /<lang>/
// with an explicit base, so the copy is correct as-is.
import { cp, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';

if (!existsSync('dist/en/index.html')) {
  throw new Error('dist/en/index.html missing — English build failed');
}
await mkdir('dist', { recursive: true });
await cp('dist/en/index.html', 'dist/index.html');
console.log('postbuild: dist/index.html (English root) written from dist/en/');

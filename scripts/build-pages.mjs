import { copyFile, mkdir, writeFile } from 'node:fs/promises';

const pages = new URL('../docs/', import.meta.url);
await mkdir(pages, { recursive: true });
await copyFile(new URL('../dist/index.html', import.meta.url), new URL('index.html', pages));
await writeFile(new URL('.nojekyll', pages), '');

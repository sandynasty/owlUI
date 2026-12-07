import {appendFile, readFile} from 'node:fs/promises';

const urls = ['./LICENSE', './src/fonts/Geist-OFL.txt', './src/fonts/Doto-OFL.txt', './THIRD-PARTY-NOTICES.txt', './dist/.vite/license.md'];
const notices = await Promise.all(urls.map(path => readFile(new URL(path, import.meta.url), 'utf8')));
const text = notices.join('\n\n').replaceAll('-->', '-- >');
await appendFile(new URL('./dist/index.html', import.meta.url), '\n<!--\n' + text + '\n-->\n');

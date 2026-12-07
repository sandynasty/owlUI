import {fileURLToPath} from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import {defineConfig} from 'vite';
import {viteSingleFile} from 'vite-plugin-singlefile';

export default defineConfig({
  plugins: [tailwindcss(), viteSingleFile()],
  resolve: {alias: [{find: /^@\//, replacement: fileURLToPath(new URL('./src/beui/', import.meta.url))}]},
  oxc: {jsx: {runtime: 'automatic'}},
  build: {license: true},
});

import {readFile, readdir, writeFile} from 'node:fs/promises';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {guideEntries} from '../src/guides-data.js';

const names = new Map();
const publicEntryPoints = new Map();
const roots = ['@astryxdesign/core', '@astryxdesign/richtext'];

for (const packageName of roots) {
  const root = fileURLToPath(new URL('../node_modules/' + packageName + '/', import.meta.url));
  const manifest = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
  const entries = new Map();
  for (const [subpath, target] of Object.entries(manifest.exports)) {
    if (subpath.includes('*') || !target.types?.endsWith('.d.ts')) continue;
    const source = await readFile(join(root, target.types), 'utf8');
    const symbols = new Set();
    for (const [, declarations] of source.matchAll(/^export\s*\{([^}]+)\}/gm)) {
      for (const definition of declarations.split(',')) {
        const declaration = definition.trim();
        if (declaration && !declaration.startsWith('type ')) {
          symbols.add(declaration.split(/\s+as\s+/).at(-1));
        }
      }
    }
    const packagePath = packageName + subpath.slice(1);
    entries.set(subpath, {packagePath, symbols});
    for (const symbol of symbols) {
      if (!publicEntryPoints.has(symbol)) publicEntryPoints.set(symbol, packagePath);
    }
  }

  const files = await readdir(join(root, 'src'), {recursive: true});
  for (const file of files.sort()) {
    if (!file.endsWith('.doc.mjs')) continue;
    const {docs} = await import(pathToFileURL(join(root, 'src', file)));
    if (!docs?.name) continue;
    const folder = file.split('/')[0];
    const directEntry = entries.get(packageName.endsWith('/core') ? './' + folder : '.');
    const packagePath = directEntry?.symbols.has(docs.name)
      ? directEntry.packagePath : publicEntryPoints.get(docs.name);
    if (!packagePath?.startsWith(packageName)) continue;
    names.set(docs.name, {
      name: docs.name,
      label: docs.displayName ?? docs.name,
      category: docs.category ?? docs.group ?? (packageName.endsWith('/richtext') ? 'Rich Text' : folder),
      packagePath,
      keywords: docs.keywords ?? [],
      description: docs.usage?.description ?? docs.description,
      anatomy: docs.usage?.anatomy,
      practices: docs.usage?.bestPractices,
      parameters: docs.params,
      returns: docs.returns,
      example: docs.examples?.find(item => typeof item.code === 'string'),
      props: (docs.props ?? []).filter(prop => prop.name).map(prop => ({
        name: prop.name,
        type: prop.type,
        required: Boolean(prop.required),
        description: prop.description,
        default: prop.default,
      })),
    });
  }
}

for (const guide of guideEntries) {
  for (const name of guide.apis) {
    if (names.has(name)) continue;
    const packagePath = publicEntryPoints.get(name);
    if (!packagePath) throw new Error('Missing public API for ' + guide.title + ': ' + name);
    names.set(name, {name, label: name, packagePath, category: guide.group, keywords: [], props: []});
  }
}
const components = [...names.values()].sort((a, b) => a.label.localeCompare(b.label));
await writeFile(new URL('../src/component-index.json', import.meta.url), JSON.stringify(components));
console.log('Indexed ' + components.length + ' Astryx APIs for ' + guideEntries.length + ' guides.');

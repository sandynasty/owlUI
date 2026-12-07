import {mkdir, readdir, readFile, rm, writeFile} from 'node:fs/promises';
import {basename, dirname, join} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {guideEntries} from '../src/guides-data.js';
import {fillTemplatePlaceholders} from '../node_modules/@astryxdesign/cli/foundation/discovery/template-placeholders.mjs';
import {replaceTemplateDemos} from '../node_modules/@astryxdesign/cli/foundation/discovery/template-adapter.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const generated = join(root, 'src/generated');
const output = join(generated, 'blocks');
const official = [
  'node_modules/@astryxdesign/cli/assets/templates/blocks/components',
  'node_modules/@astryxdesign/richtext/blocks',
];
const handBuilt = {
  Overview: ['LayoutScale'],
  Indicator: ['IndicatorStates'],
  'Base Typeahead': ['WorkbenchBaseTypeahead'],
  'Chat Composer Token Element': ['WorkbenchChatToken'],
  'Rich Text Editor Auto-Link Plugin': ['RichTextLinks'],
  'Rich Text Editor Toolbar': ['RichTextFormatting'],
  'Rich Text View': ['RichTextReading'],
};
const preferred = {
  'App Shell': ['AppShellShowcase'],
  Avatar: ['AvatarInitialsFallback'],
  'Date Input': ['DateInputShowcase'],
  Selector: ['WorkbenchSelector'],
  Tabs: ['WorkbenchTabs'],
  'Text Input': ['WorkbenchTextInput'],
  'Text Area': ['WorkbenchTextArea'],
  'Number Input': ['WorkbenchNumberInput'],
  'Dropdown Menu': ['WorkbenchMenu'],
  Dialog: ['WorkbenchDialog'],
  Drawer: ['WorkbenchDrawer'],
  'Bottom Sheet': ['BottomSheetShowcase'],
  'File Input': ['FileInputBasic'],
  Button: ['ButtonVariants'],
  Chat: ['WorkbenchChat', 'ChatDictation'],
  'Chat Layout': ['WorkbenchChat'],
  Table: ['WorkbenchTable'],
  'Chat Dictation Button': ['ChatDictation'],
  'Rich Text Editor': ['RichTextFormatting'],
  'useLightbox': ['LightboxHookUsage'],
  Resizable: ['ResizableSidebar'],
};
const custom = {
  LayoutScale: 'Spacing and corner scale',
  IndicatorStates: 'Selection indicators',
  WorkbenchBaseTypeahead: 'Search frameworks with custom results',
  RichTextLinks: 'Autolinking in an editor',
  RichTextFormatting: 'Edit and preview formatted notes',
  RichTextReading: 'Read formatted notes',
  ChatDictation: 'Dictate and send a message',
  WorkbenchChat: 'Send a message in a conversation',
  WorkbenchChatToken: 'Render a composer token',
  WorkbenchTable: 'Search, sort and change table density',
  WorkbenchTabs: 'Switch between activity views',
  WorkbenchSelector: 'Choose a workspace region',
  WorkbenchTextInput: 'Validate an email address',
  WorkbenchTextArea: 'Enter a project note',
  WorkbenchNumberInput: 'Set the number of seats',
  WorkbenchMenu: 'Open a row actions menu',
  WorkbenchDialog: 'Confirm an archive action',
  WorkbenchDrawer: 'Open version history',
};
const labels = {
  DividerShowcase: 'Standard dividers',
  DividerVariants: 'Divider line styles',
  ButtonShowcase: 'Button size and state overview',
  ButtonVariants: 'Primary, secondary and ghost buttons',
};
const extras = [
  ['Chat', 'Chat Composer', 'ChatComposer'],
  ['Chat', 'Chat Composer Drawer', 'ChatComposerDrawer'],
  ['Chat', 'Chat Composer Input', 'ChatComposerInput'],
  ['Chat', 'Chat Composer Token Element', 'ChatComposerTokenElement'],
  ['Chat', 'Chat Dictation Button', 'ChatDictationButton'],
  ['Chat', 'Chat Layout', 'ChatLayout'],
  ['Chat', 'Chat Layout Scroll Button', 'ChatLayoutScrollButton'],
  ['Chat', 'Chat Message', 'ChatMessage'],
  ['Chat', 'Chat Message Bubble', 'ChatMessageBubble'],
  ['Chat', 'Chat Message List', 'ChatMessageList'],
  ['Chat', 'Chat Message Metadata', 'ChatMessageMetadata'],
  ['Chat', 'Chat Send Button', 'ChatSendButton'],
  ['Chat', 'Chat System Message', 'ChatSystemMessage'],
  ['Chat', 'Chat Tokenized Text', 'ChatTokenizedText'],
  ['Chat', 'Chat Tool Calls', 'ChatToolCalls'],
  ['Chat', 'useChatDictation', 'useChatDictation'],
  ['Chat', 'useChatPasteAsToken', 'useChatPasteAsToken'],
  ['Chat', 'useSpeechRecognition', 'useSpeechRecognition'],
  ['Calendar', 'useCalendarConstraints', 'useCalendarConstraints'],
  ['Calendar', 'useCalendarDays', 'useCalendarDays'],
  ['Calendar', 'useCalendarNavigation', 'useCalendarNavigation'],
  ['Button', 'Button Group', 'ButtonGroup'],
  ['Bottom Sheet', 'Bottom Sheet Switcher', 'BottomSheetSwitcher'],
].map(([parent, title, name]) => ({parent, title, apis: [name]}));

function ensureAvailable(source) {
  const imports = source.matchAll(/\b(?:from\s*|import\s*)['"]([^'"\n]+)['"]/g);
  for (const [, specifier] of imports) {
    if (!/^(?:@astryxdesign\/|@stylexjs\/|@heroicons\/|@lexical\/|lucide-react$|lexical$|react(?:\/|$)|react-dom(?:\/|$))/.test(specifier)) return false;
    try { import.meta.resolve(specifier); } catch { return false; }
  }
  return !/\bstylex\.(?:create|defineVars|createTheme)\(/.test(source);
}

const candidates = new Map();
for (const base of official) {
  const folder = join(root, base);
  const files = await readdir(folder, {recursive: true});
  for (const relative of files.filter(file => /\.(?:doc|template)\.mjs$/.test(file)).sort()) {
    const path = join(folder, relative);
    const definitions = await import(pathToFileURL(path));
    const doc = definitions.doc ?? definitions.default;
    if (!doc || doc.isReady === false) continue;
    const file = path.replace(/\.(?:doc|template)\.mjs$/, '.tsx');
    const raw = await readFile(file, 'utf8').catch(error => {
      if (error.code !== 'ENOENT') throw error;
      return '';
    });
    if (!raw.includes('export default')) continue;
    const id = basename(file, '.tsx');
    // This internal trigger toggles its surrounding site shell, unlike the isolated shell examples.
    if (id === 'AppShellMobileHookUsage') continue;
    let {source} = fillTemplatePlaceholders(replaceTemplateDemos(raw).source);
    if (id === 'ThemeShowcase') {
      // The nested samples follow the workbench, including when its mode differs from the OS.
      source = source
        .replace('{Theme, defineTheme}', '{Theme, defineTheme, useTheme}')
        .replace('export default function ThemeShowcase() {', 'export default function ThemeShowcase() {\n  const {mode} = useTheme();')
        .replaceAll('<Theme theme=', '<Theme mode={mode} theme=')
        .replace('<Heading level={4}>', '<Heading level={4} style={{color: "var(--color-text-primary)"}}>')
        .replace("'--color-accent': ['#fda26c', '#faf8ed'],", "'--color-accent': ['#fda26c', '#faf8ed'],\n    '--color-on-accent': ['#1c222a', '#1c222a'],")
        .replace("'--color-accent': ['#063f33', '#9fcda0'],", "'--color-accent': ['#063f33', '#9fcda0'],\n    '--color-on-accent': ['#FFFFFF', '#063f33'],")
        .replace('variant="primary"','variant="primary" style={{color: "var(--color-on-accent)"}}');
    }
    if (id === 'CarouselShowcase') {
      source = source.replace('hasButtons={false}', 'hasButtons hasEdgeFade={false} className="workbench-carousel"')
        .replace('style={{minWidth: 200}}', 'style={{width: "100%", flex: "0 0 100%"}}');
    }
    if (id === 'HoverCardShowcase') {
      source = source.replace('<Avatar name="Jane Doe" size="lg" />','<Avatar name="Jane Doe" size="lg" shape="rounded" />');
    }
    // Localise regenerated demos as well as handwritten specimens.
    source = source
      .replaceAll('en-US', 'en-SG')
      .replaceAll('you@example.com', 'mei@example.sg')
      .replaceAll('John Doe', 'Daniel Lim')
      .replaceAll('Jane Doe', 'Nur Aisyah')
      .replaceAll('Alice Johnson', 'Mei Tan')
      .replaceAll('Alice Chen', 'Hui Min Chen')
      .replaceAll('Ada Lovelace', 'Priya Nair')
      .replaceAll('Project Alpha', 'Punggol pilot')
      .replaceAll('<TimeInput\n', '<TimeInput\n        controlClassName="owl-date-time-control"\n')
      .replaceAll('<DateInput\n', '<DateInput\n        controlClassName="owl-date-time-control"\n')
      .replaceAll('<DateTimeInput\n', '<DateTimeInput\n        controlClassName="owl-date-time-control"\n')
      .replaceAll('<DateRangeInput\n', '<DateRangeInput\n        controlClassName="owl-date-time-control"\n');
    if (id === 'TimeInputShowcase') {
      source = source.replace('label="Time"', 'label="Collection time (SGT)"');
    }
    if (id === 'DateTimeInputShowcase') {
      source = source.replace('label="Meeting time"', 'label="Site visit (SGT)"');
    }
    if (!ensureAvailable(source)) continue;
    candidates.set(id, {id, doc, source, group: relative.split('/')[0]});
  }
}

const registry = {};
const used = new Map();
for (const guide of [...guideEntries, ...extras]) {
  const matching = [...candidates.values()].filter(entry => guide.apis.some(api =>
    entry.doc.exampleFor === api || entry.group === api
  ));
  matching.sort((a, b) => Number(b.doc.isShowcase === true) - Number(a.doc.isShowcase === true));
  const leading = [...(handBuilt[guide.title] ?? []), ...(preferred[guide.title] ?? [])];
  const selected = [...new Set([...leading, ...matching.map(item => item.id)])]
    .filter(id => Object.hasOwn(custom, id) || candidates.has(id))
    .slice(0, 1);
  if (!selected.length) throw new Error('No playable preview for ' + guide.title);
  registry[guide.title] = selected.map(id => {
    if (custom[id]) return {id, label: custom[id], custom: true};
    const {doc, source} = candidates.get(id);
    used.set(id, source);
    return {id, label: labels[id] ?? doc.displayName ?? doc.name ?? id, description: doc.description};
  });
}

await rm(output, {recursive: true, force: true});
await mkdir(output, {recursive: true});
await Promise.all([...used].map(([id, source]) => writeFile(join(output, id + '.tsx'), source)));
const runtime = [
  '// Generated from Astryx CLI and local demonstrations by scripts/build-previews.mjs.',
  'export const extraTopics = ' + JSON.stringify(extras) + ';',
  'export const previewIndex = ' + JSON.stringify(registry) + ';',
  'export const loadPreview = {',
  ...[...used.keys()].map(id => '  ' + JSON.stringify(id) + ': () => import(' + JSON.stringify('./blocks/' + id + '.tsx') + '),'),
  '};',
  '',
].join('\n');
await writeFile(join(generated, 'previews.js'), runtime);
console.log(Object.keys(registry).length + ' topics have previews, using ' + used.size + ' upstream example modules.');

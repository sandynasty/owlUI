# Owl UI 0.7

An independent React design system built on Astryx Core 0.7.19. It combines Geist and Geist Serif typography, editorial spacing, continuous corners and translucent overlays. Owl UI maps its reference palette to light and dark semantic roles across the workbench.

## Live preview

[Open the Owl UI preview](https://OWNER.github.io/REPOSITORY/)

The preview is a standalone page with the dashboard and interactive component
catalog. Replace `OWNER` and `REPOSITORY` with this repository's GitHub owner
and name, or paste the published URL from **Settings → Pages**.

### Publish the preview

1. Push the contents of this package to the repository's `main` branch.
2. In **Settings → Pages**, choose **Deploy from a branch**, then `main`
   and `/docs`, and save.
3. Use the URL shown in **Settings → Pages** as the repository's website link
   and in the preview link above.

The package includes the built preview at `docs/index.html`. To refresh it
after source changes, run `npm run build:pages` and commit the updated page.

## Run the workbench

Use Node.js 22.13 or later with npm.

```sh
npm ci
npm run dev
```

Run `npm run build` to create `dist/index.html`. Open the file directly in a browser for the full offline workbench.

## Use the theme

`src/system.jsx` is the reusable entry point. Import `WorkbenchTheme` around the application and use `Field` for the themed text, multiline, numeric and selection inputs. Other Astryx components continue to use their normal imports.

```jsx
import {useState} from 'react';
import {Field, WorkbenchTheme} from './src/system.jsx';

function Example() {
  const [value, setValue] = useState('');
  return (
    <WorkbenchTheme mode="light">
      <Field label="Workspace name" value={value} onChange={setValue} />
    </WorkbenchTheme>
  );
}
```

- `src/tokens.css` defines the ramp for display type, section titles, component titles, labels and status text. It also controls spacing, shape, motion, light and dark colours, and glass. The 4px base rhythm supports 56px controls, 22px popup corners with 4px insets and 18px rows, 32px cards and 38px dialog corners.
- `src/theme.css` maps tokens to Astryx and defines the shared input, button and overlay treatments. Inputs retain Astryx's semantics and status announcements.
- `src/workbench.css` lays out the reference site. The workbench's style and sample data live outside the theme.

Geist is used for interface text and headings, with Geist Serif shown in the typography specimen. Both are embedded in the offline build, with the SIL Open Font License in `src/fonts/Geist-OFL.txt`. The workbench uses Singapore English and Singapore sample data. CSS continuous corners use rounded corners as a fallback. Glass responds to the workbench toggle and the operating-system preference where available.

## Explore the components

Open **Components**, search by topic, and select an example. Every requested topic has a working demonstration or rendered specimen, including the hook and utility topics. Use **Reset example** to restore its initial state. The detail view brings together the live stage, design guidelines, anatomy, imports and documented properties. Component URLs use local fragments, such as `#component/tokenizer`.

The workbench includes the 98 requested topics and related Chat, Calendar, Button and Bottom Sheet examples. The **Reference** also lists public Astryx APIs that are outside the live workbench scope.

The offline build includes the executable React examples and local fixtures. Examples that call browser features, such as microphone dictation, depend on browser support and permission.

## Dashboard

Commerce overview uses sample data for November 2026. The date range and channel selection update the performance charts, metrics and payments. Search, status and sorting refine the payment table and the CSV export. The Area, Bar and Donut charts reuse the chart components from the catalog. The dashboard adds indigo, teal, coral and amber semantic tokens with values for light and dark modes.

## Component selection and sound

Components is the shared catalog for controls, charts, product patterns, agent interfaces and micro-interactions. Each topic has a single canonical preview. Date Input and Date Range Input represent the single-day and reporting-range use cases. The dashboard uses the same Date Range Input implementation shown in the guide.

Interaction sounds start enabled and can be muted in Foundations. The setting persists in the browser. Controls play quiet cues on activation or selection, and the copy cue plays after a successful clipboard write. The Sound Feedback guide lets you audition cues. Browsers start playback after user interaction.

## Example sources

`scripts/index-components.mjs` indexes Astryx Core and Rich Text documentation. `scripts/build-previews.mjs` compiles a registry from the matching, MIT-licensed Astryx CLI and Rich Text example blocks. The build resolves template icons and substitutes bundled placeholders for docsite media. `src/live-demos.jsx` supplies themed examples and fills gaps in the upstream coverage. The generation step checks every topic has a runtime example.

The Astryx registries regenerate during `npm run dev` and `npm run build`. The beUI components, demos and sound recipes are vendored under `src/beui` from [starc007/ui-components](https://github.com/starc007/ui-components/tree/8b9aa9b103c9e0050f4dee8f7da1e1b13fc372dc) under the MIT license. Its example registry is maintained separately at `src/beui/preview-registry.js`. The Workbench includes local demo media and sound synthesis. GPU effects, voice capture and clipboard actions use browser capabilities.

See `THIRD-PARTY-NOTICES.txt` for notices. The standalone HTML embeds the bundled dependency notices.

## License

Owl UI project code is available under the [MIT License](LICENSE). See
[THIRD-PARTY-NOTICES.txt](THIRD-PARTY-NOTICES.txt) for upstream notices.


## Credits

Created by [Sandy Galabada](https://iamsandy.com) for
[Upsense™ Studio Singapore](https://upsense.sg).

Large dashboard numbers use [Doto](https://fonts.google.com/specimen/Doto).
The font is embedded for offline use. See `src/fonts/Doto-OFL.txt`.

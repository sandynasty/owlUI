import {InteractionSoundProvider, InteractionSoundSetting} from './feedback-controls.jsx';
import React, {useEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Button} from '@astryxdesign/core/Button';
import {Card} from '@astryxdesign/core/Card';
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog';
import {DropdownMenu, DropdownMenuItem} from '@astryxdesign/core/DropdownMenu';
import {Switch} from '@astryxdesign/core/Switch';
import {WorkbenchTheme} from './system.jsx';
import {AdvancedSpecimens, FieldSpecimen, SettingsPattern, TablePattern} from './specimens.jsx';
import {Catalog} from './catalog.jsx';
import {Guides} from './guides.jsx';
import './beui.css';
import owlIcon from './owl-app-icon.svg?inline';
import studioLogo from './upsense-studio.svg?inline';
import './workbench.css';
import {Dashboard} from './dashboard.jsx';
import './dashboard.css';

const sections = ['Dashboard', 'Foundations', 'Components', 'Patterns', 'Reference'];
const palette = [['Clear White', 'owl-white'], ['Action Blue', 'owl-action-blue'], ['Bright Blue', 'owl-blue'], ['Sky Blue', 'owl-sky'], ['Blue Grey', 'owl-blue-grey'], ['Bench Green', 'owl-bench-green'], ['Matte Orange', 'owl-orange'], ['Deep Red', 'owl-deep-red'], ['Ink', 'owl-black']];
const spacing = [4, 8, 16, 24, 32, 48];
function Section({id, title, description, children}) {
  return <section className="section" id={id} aria-labelledby={id + '-title'}>
    <header className="section-heading">
      <h2 id={id + '-title'}>{title}</h2>
      {description && <p>{description}</p>}
    </header>
    {children}
  </section>;
}

function Foundations({solid, setSolid}) {
  return <Section id="foundations" title="Foundations" description="The shared rules for type, colour, spacing and shape.">
    <div className="foundation-grid">
      <Card className="specimen type-specimen">
        <h3>Typography</h3>
        <p className="type-display">Room to read.</p>
        <p className="type-subhead">A clear point of focus</p>
        <p className="sample-body">Geist Serif for display. Geist for controls, data and supporting text.</p>
      </Card>
      <Card className="specimen palette-specimen">
        <h3>Colour</h3>
        <div className="swatches">{palette.map(([label, token]) =>
          <div key={token}><span aria-hidden="true" className="swatch" style={{background: 'var(--' + token + ')'}} />{label}</div>
        )}</div>
      </Card>
      <Card className="specimen">
        <h3>Spacing</h3>
        <div className="spacing-scale">{spacing.map(size =>
          <div key={size}><span aria-hidden="true" style={{height: size}} />{size}</div>
        )}</div>
      </Card>
      <Card className="specimen">
        <h3>Continuous corners</h3>
        <div className="shape-scale">
          <div><span className="shape control-shape" aria-hidden="true" />Control</div>
          <div><span className="shape card-shape" aria-hidden="true" />Card</div>
          <div><span className="shape panel-shape" aria-hidden="true" />Panel</div>
        </div>
      </Card>
    </div>
    <Card className="specimen glass-specimen">
      <div className="glass-copy">
        <h3>Glass surfaces</h3>
        <p>Frost softens the content behind navigation and floating panels. The material can switch to an opaque surface.</p>
        <Switch label="Reduce transparency" value={solid} onChange={setSolid} />
        <InteractionSoundSetting />
      </div>
      <div className="glass-sample">
        <div className="material-shape" aria-hidden="true" />
        <div className="glass-panel material-example">
          <span className="material-label">Navigation material</span>
          <strong>{solid ? 'Solid surface' : 'Frosted glass'}</strong>
        </div>
      </div>
    </Card>
  </Section>;
}

function Components({announce}) {
  const [dialog, setDialog] = useState(false);
  const [loading, setLoading] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  function save() {
    setLoading(true);
    timer.current = setTimeout(() => {
      setLoading(false);
      announce('Example saved.');
    }, 650);
  }

  return <Section id="specimens" title="Component combinations" description="Controls and feedback shown together in common states.">
    <div className="component-grid">
      <Card className="specimen component-card">
        <h3>Buttons</h3>
        <div className="action-row">
          <Button className="control primary" variant="primary" label={loading ? 'Saving' : 'Save'} onClick={save} isLoading={loading} />
          <Button className="control" label="Preview" onClick={() => announce('Preview is ready.')} />
          <Button className="control" label="Unavailable" isDisabled />
        </div>
      </Card>
      <FieldSpecimen />
      <Card className="specimen component-card">
        <h3>Menu</h3>
        <DropdownMenu button={{label:'More actions', className:'control'}} alignment="start" className="work-menu">
          <DropdownMenuItem label="Duplicate" onClick={() => announce('Example duplicated.')} />
          <DropdownMenuItem label="Move to archive" onClick={() => announce('Example moved to archive.')} />
          <DropdownMenuItem label="Export" isDisabled />
        </DropdownMenu>
      </Card>
      <Card className="specimen component-card">
        <h3>Dialog</h3>
        <Button className="control" label="Open dialog" onClick={() => setDialog(true)} />
        <Dialog isOpen={dialog} onOpenChange={setDialog} className="work-dialog glass-panel" width={480}>
          <DialogHeader title="Archive this example?" onOpenChange={setDialog} />
          <p>You can restore it from the archive.</p>
          <div className="action-row dialog-actions">
            <Button label="Cancel" className="control" onClick={() => setDialog(false)} />
            <Button label="Archive" className="control primary" variant="primary" onClick={() => {
              setDialog(false);
              announce('Example archived.');
            }} />
          </div>
        </Dialog>
      </Card>
      <AdvancedSpecimens />
    </div>
  </Section>;
}

function App() {
  const [mode, setMode] = useState('light');
  const [navigation, setNavigation] = useState(false);
  const [solid, setSolid] = useState(false);
  const [message, setMessage] = useState('');
  const toastTimer = useRef(null);
  useEffect(() => () => clearTimeout(toastTimer.current), []);
  useEffect(() => {
    document.documentElement.dataset.transparency = solid ? 'reduced' : 'standard';
    return () => {delete document.documentElement.dataset.transparency;};
  }, [solid]);

  function announce(message) {
    clearTimeout(toastTimer.current);
    setMessage({text: message});
    toastTimer.current = setTimeout(() => setMessage(''), 3500);
  }

  function goTo(section) {
    setNavigation(false);
    const target = document.getElementById(section.toLowerCase());
    location.hash = section.toLowerCase();
    requestAnimationFrame(() => target?.scrollIntoView());
  }

  return <WorkbenchTheme mode={mode}><InteractionSoundProvider>
    <a className="skip" href="#main">Skip to content</a>
    <header className="topbar">
      <div className="topbar-inner">
        <a className="wordmark" href="#main"><img className="mark" src={owlIcon} alt="" width={32} height={32} /><span>Owl UI</span></a>
        <nav className="desktop-nav" aria-label="Workbench">{sections.map(section =>
          <a href={'#' + section.toLowerCase()} key={section}>{section}</a>
        )}</nav>
        <div className="top-actions">
          <Button className="control appearance" label={mode === 'light' ? 'Dark mode' : 'Light mode'}
            onClick={() => setMode(mode === 'light' ? 'dark' : 'light')} />
          <Button className="control mobile-menu" label="Menu" onClick={() => setNavigation(true)} />
        </div>
      </div>
    </header>
    <Dialog isOpen={navigation} onOpenChange={setNavigation} className="navigation-panel" width={520}>
      <DialogHeader title="Owl UI" onOpenChange={setNavigation} />
      <nav className="overlay-nav" aria-label="Workbench">
        {sections.map(section => <Button className="nav-action" variant="ghost" label={section} key={section} onClick={() => goTo(section)} />)}
      </nav>
    </Dialog>
    <main id="main" className="shell">
      <Dashboard announce={announce} />
      <Foundations solid={solid} setSolid={setSolid} />
      <Section id="components" title="Components" description="Try each component live, then see its usage and properties.">
        <div id="guidelines"><Guides /></div>
      </Section>
      <Components announce={announce} />
      <Section id="patterns" title="Patterns" description="Compositions that use the same tokens at different densities.">
        <div className="pattern-stack">
          <TablePattern />
          <SettingsPattern announce={announce} />
        </div>
      </Section>
      <Section id="reference" title="Reference">
        <Catalog />
      </Section>
    </main>
    <footer className="shell site-credits">
      <a className="credit-logo" href="https://upsense.sg" aria-label="Upsense Studio Singapore">
        <img src={studioLogo} alt="" width={883} height={250} />
      </a>
      <p>Created by <a href="https://iamsandy.com">Sandy Galabada</a> for <a href="https://upsense.sg">Upsense™ Studio Singapore</a>.</p>
    </footer>
    <div className="feedback" role="status" aria-live="polite">{message && <span key={message.text}>{message.text}</span>}</div>
  </InteractionSoundProvider></WorkbenchTheme>;
}

createRoot(document.getElementById('root')).render(<App />);

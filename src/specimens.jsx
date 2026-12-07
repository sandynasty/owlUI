import {SlidingTabList} from './feedback-controls.jsx';
import React, {useRef, useState} from 'react';
import {Avatar} from '@astryxdesign/core/Avatar';
import {Badge} from '@astryxdesign/core/Badge';
import {Banner} from '@astryxdesign/core/Banner';
import {Button} from '@astryxdesign/core/Button';
import {Card} from '@astryxdesign/core/Card';
import {CheckboxInput} from '@astryxdesign/core/CheckboxInput';
import {Collapsible} from '@astryxdesign/core/Collapsible';
import {Drawer} from '@astryxdesign/core/Drawer';
import {ProgressBar} from '@astryxdesign/core/ProgressBar';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {Skeleton} from '@astryxdesign/core/Skeleton';
import {Slider} from '@astryxdesign/core/Slider';
import {Switch} from '@astryxdesign/core/Switch';
import {Tab} from '@astryxdesign/core/TabList';
import {Table, proportional, useTableSortable} from '@astryxdesign/core/Table';
import {
  RichTextEditor, RichTextEditorToolbar, RichTextEditorAutoLinkPlugin, RichTextView,
} from '@astryxdesign/richtext';
import '@astryxdesign/richtext/richtext.css';
import {Field} from './system.jsx';

export function FieldSpecimen() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const emailRef = useRef(null);
  const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const status = submitted ? {
    type: isValid ? 'success' : 'error',
    message: isValid ? 'Email address confirmed.' : 'Enter a valid email address.',
  } : undefined;

  return <Card className="specimen component-card">
    <h3>Text field</h3>
    <form className="field-form" noValidate onSubmit={event => {
      event.preventDefault();
      setSubmitted(true);
      if (!isValid) emailRef.current?.focus();
    }}>
      <Field ref={emailRef} label="Email address" type="email" autoComplete="email" value={email} isRequired
        onChange={value => {setSubmitted(false); setEmail(value);}}
        status={status} placeholder="mei@example.sg" />
      <Button className="control" type="submit" label="Validate" />
    </form>
  </Card>;
}

export function RichTextSpecimen() {
  const [preview, setPreview] = useState('');
  const [content, setContent] = useState('');
  return <Card className="specimen component-card rich-specimen">
    <h3>Rich text</h3>
    <RichTextEditor label="Release notes" placeholder="Write a release note"
      onChange={state => setContent(JSON.stringify(state.toJSON()))}
      toolbar={<RichTextEditorToolbar />}
      plugins={<RichTextEditorAutoLinkPlugin />} />
    <div className="action-row">
      <Button className="control" label="Preview notes" isDisabled={!content} onClick={() => setPreview(content)} />
    </div>
    {preview && <div className="rich-preview" aria-label="Release notes preview" role="region">
      <RichTextView value={preview} />
    </div>}
  </Card>;
}

export function AdvancedSpecimens() {
  const [region, setRegion] = useState('Singapore');
  const [notes, setNotes] = useState('');
  const [seats, setSeats] = useState(4);
  const [enabled, setEnabled] = useState(true);
  const [checked, setChecked] = useState(false);
  const [segment, setSegment] = useState('Team');
  const [progress, setProgress] = useState(55);
  const [banner, setBanner] = useState(true);
  const [drawer, setDrawer] = useState(false);

  return <>
    <Card className="specimen component-card">
      <h3>Form controls</h3>
      <div className="stack">
        <Field kind="select" label="Region" value={region} onChange={setRegion} options={['Singapore', 'Central Region', 'East Region', 'North Region', 'North-East Region', 'West Region']} />
        <Field kind="number" label="Seats" min={1} max={50} value={seats} onChange={setSeats} hasNumberSteppers />
        <Field kind="multiline" label="Notes" value={notes} onChange={setNotes} rows={3} placeholder="Add notes for your team" />
      </div>
    </Card>
    <Card className="specimen component-card">
      <h3>Selection</h3>
      <div className="stack">
        <Switch label="Email summaries" value={enabled} onChange={setEnabled} />
        <CheckboxInput label="Include archived items" value={checked} onChange={setChecked} />
        <SegmentedControl className="work-segments" label="Visibility" value={segment} onChange={setSegment} size="lg">
          {['Private', 'Team', 'Public'].map(value => <SegmentedControlItem className="segment-item" label={value} value={value} key={value} />)}
        </SegmentedControl>
      </div>
    </Card>
    <Card className="specimen component-card">
      <h3>Feedback</h3>
      <div className="stack">
        <div className="action-row">
          <Badge label="Draft" variant="neutral" className="status-badge" />
          <Badge label="Published" variant="success" className="status-badge" />
          <Badge label="Needs review" variant="warning" className="status-badge" />
        </div>
        {banner ? <Banner className="work-banner" status="info" title="Changes are visible to your team" isDismissable
          onDismiss={() => setBanner(false)} /> : <Button className="control" label="Show banner" onClick={() => setBanner(true)} />}
        <Slider label="Adjust progress" value={progress} min={0} max={100} onChange={setProgress} />
        <ProgressBar label="Import progress" value={progress} hasValueLabel className="work-progress" />
      </div>
    </Card>
    <Card className="specimen component-card">
      <h3>Layers and disclosure</h3>
      <div className="stack">
        <Button className="control" label="Open drawer" onClick={() => setDrawer(true)} />
        <Collapsible className="work-collapsible" trigger="View publishing details">
          <p>Published revisions are visible to everyone with workspace access.</p>
        </Collapsible>
        <div className="action-row">
          <Avatar size={44} shape="rounded" name="Jordan Lee" className="work-avatar" />
          <div className="loading-specimen" role="img" aria-label="Loading profile placeholder">
            <Skeleton className="work-skeleton" width={110} height={14} />
            <Skeleton className="work-skeleton" width={72} height={10} />
          </div>
        </div>
      </div>
      <Drawer label="Version history" isOpen={drawer} onOpenChange={setDrawer} width={440} className="glass-panel work-drawer">
        <header className="drawer-heading">
          <h3>Version history</h3>
          <Button className="control" label="Close" onClick={() => setDrawer(false)} />
        </header>
        <p>Published · 4 Dec 2026</p>
        <p>Draft saved · 2 Dec 2026</p>
      </Drawer>
    </Card>
    <Card className="specimen component-card">
      <h3>Tabs</h3>
      <ActivityTabs />
    </Card>
    <RichTextSpecimen />
  </>;
}

export function ActivityTabs() {
  const [tab, setTab] = useState('overview');
  const id = React.useId();
  return <>
    <SlidingTabList className="work-tabs" aria-label="Activity views" value={tab} onChange={setTab}>
      <Tab className="work-tab" id={id + '-overview'} panelId={id + '-panel-overview'} label="Overview" value="overview" />
      <Tab className="work-tab" id={id + '-recent'} panelId={id + '-panel-recent'} label="Recent" value="recent" />
    </SlidingTabList>
    <p id={id + '-panel-overview'} className="tab-panel" role="tabpanel" aria-labelledby={id + '-overview'} tabIndex={0}
      hidden={tab !== 'overview'}>Your workspace activity at a glance.</p>
    <p id={id + '-panel-recent'} className="tab-panel" role="tabpanel" aria-labelledby={id + '-recent'} tabIndex={0}
      hidden={tab !== 'recent'}>The latest changes appear here.</p>
  </>;
}

const records = [
  {id: 'notes', name: 'Field notes', owner: 'Design', status: 'Published', updated: '2026-12-04'},
  {id: 'launch', name: 'Launch checklist', owner: 'Operations', status: 'Draft', updated: '2026-12-02'},
  {id: 'guidelines', name: 'Interface guidelines', owner: 'Design', status: 'Published', updated: '2026-11-28'},
  {id: 'research', name: 'Research archive', owner: 'Research', status: 'Archived', updated: '2026-11-20'},
];

const dateFormat = new Intl.DateTimeFormat('en-SG', {dateStyle: 'medium', timeZone: 'UTC'});
const columns = [
  {key: 'name', header: 'Name', width: proportional(1.5, {minWidth: 160}), sortable: true},
  {key: 'owner', header: 'Team', width: proportional(1, {minWidth: 110}), sortable: true},
  {key: 'status', header: 'Status', width: proportional(1, {minWidth: 108}),
    renderCell: item => <Badge className="status-badge" label={item.status} variant={item.status === 'Published' ? 'success' : 'neutral'} />},
  {key: 'updated', header: 'Updated', width: proportional(1, {minWidth: 120}), sortable: true,
    renderCell: item => dateFormat.format(new Date(item.updated))},
];

export function TablePattern() {
  const [query, setQuery] = useState('');
  const [density, setDensity] = useState('spacious');
  const [sort, setSort] = useState([]);
  const sorting = useTableSortable({sort, onSortChange: setSort});
  const visible = records.filter(record => Object.values(record).join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const [activeSort] = sort;
  if (activeSort) {
    const {sortKey, direction} = activeSort;
    visible.sort((a, b) => a[sortKey].localeCompare(b[sortKey]) * (direction === 'ascending' ? 1 : -1));
  }
  return <Card className="specimen table-card">
    <header className="subsection-heading"><h3>Documents</h3></header>
    <div className="filter-grid">
      <Field type="search" label="Search documents" value={query} onChange={setQuery} placeholder="Name, team or status" hasClear />
      <Field kind="select" label="Density" value={density} onChange={setDensity}
        options={[{value:'spacious', label:'Spacious'}, {value:'balanced', label:'Balanced'}, {value:'compact', label:'Compact'}]} />
    </div>
    <Table aria-label="Documents" className="documents-table" idKey="id" data={visible} columns={columns}
      plugins={[sorting]} density={density} dividers="rows" hasHover emptyState="No matching documents." />
    <p className="result-count" role="status">{visible.length} {visible.length === 1 ? 'document' : 'documents'}</p>
  </Card>;
}

const initialSettings = {name: 'Studio workspace', visibility: 'Team', digest: true};

export function SettingsPattern({announce}) {
  const [draft, setDraft] = useState(initialSettings);
  const [saved, setSaved] = useState(initialSettings);
  const [attempted, setAttempted] = useState(false);
  const nameRef = useRef(null);
  const change = (name, value) => setDraft(previous => ({...previous, [name]: value}));
  const invalid = attempted && !draft.name.trim();
  const dirty = Object.keys(saved).some(key => draft[key] !== saved[key]);

  return <Card className="specimen settings-card">
    <header className="subsection-heading"><h3>Workspace settings</h3></header>
    <form noValidate onSubmit={event => {
      event.preventDefault();
      setAttempted(true);
      if (!draft.name.trim()) {
        nameRef.current?.focus();
        return;
      }
      const updated = {...draft, name: draft.name.trim()};
      setDraft(updated);
      setSaved(updated);
      announce('Workspace settings saved.');
    }}>
      <div className="filter-grid">
        <Field label="Workspace name" ref={nameRef} isRequired value={draft.name} onChange={value => change('name', value)}
          status={invalid ? {type: 'error', message: 'Enter a workspace name.'} : undefined} />
        <Field kind="select" label="Default visibility" value={draft.visibility} onChange={value => change('visibility', value)}
          options={['Private', 'Team', 'Public']} />
      </div>
      <div className="settings-notifications">
        <Switch label="Weekly digest" value={draft.digest} onChange={value => change('digest', value)} />
      </div>
      <div className="action-row">
        <Button type="submit" label="Save changes" className="control primary" variant="primary" isDisabled={!dirty} />
        <Button className="control" label="Discard changes" isDisabled={!dirty} onClick={() => {setAttempted(false); setDraft(saved);}} />
      </div>
    </form>
  </Card>;
}

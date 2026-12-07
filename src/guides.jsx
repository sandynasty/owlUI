import {PatternPreview, patternGroups, patternTopics} from './pattern-previews.jsx';
import React, {Component, Suspense, lazy, useEffect, useRef, useState} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {Tab} from '@astryxdesign/core/TabList';
import {CopyCode, SlidingTabList} from './feedback-controls.jsx';
import {Card} from '@astryxdesign/core/Card';
import {Markdown} from '@astryxdesign/core/Markdown';
import {Field} from './system.jsx';
import {PropertiesTable} from './api-table.jsx';
import * as demos from './live-demos.jsx';
import {guideEntries, guideGroups} from './guides-data.js';
import {loadPreview, previewIndex, extraTopics} from './generated/previews.js';
import {topicHash} from './topic-links.js';
import componentIndex from './component-index.json';

const apis = new Map(componentIndex.map(item => [item.name, item]));
const all = 'All groups';
const groups = [...new Set([...guideGroups.map(([group]) => group), ...patternGroups])];
const filters = [all, ...groups];
const guidesByTitle = new Map(guideEntries.map(guide => [guide.title, guide]));
const childrenByParent = Map.groupBy(extraTopics.map(topic => ({
  ...topic,
  group: guidesByTitle.get(topic.parent).group,
})), topic => topic.parent);
const topics = [...guideEntries.flatMap(guide => [guide, ...(childrenByParent.get(guide.title) ?? [])]), ...patternTopics];
const legacyTopics = new Map(patternTopics.map(topic => ['#beui/' + topic.patternId, topic]));
legacyTopics.set('#beui/motion/date-range-picker', guidesByTitle.get('Date Range Input'));
const topicsByHash = new Map(topics.map(topic => [topicHash(topic.title), topic]));
const lazySamples = new Map(Object.entries(loadPreview).map(([id, load]) => [id, lazy(load)]));
const measurements = [
  ['Control', '14px corner', '56px height'],
  ['Menu or selector', '18px outer corner', '4px inset and trigger gap'],
  ['Menu row', '14px inner corner', '44px minimum height'],
  ['Card', '28px corner', '24–48px inset'],
  ['Dialog or sheet', '32px corner', '24–32px inset'],
];

class PreviewBoundary extends Component {
  state = {failed: false};

  static getDerivedStateFromError() {
    return {failed: true};
  }

  render() {
    return this.state.failed
      ? <p role="alert">This example could not run. Reset it or choose another example.</p>
      : this.props.children;
  }
}

function Preview({topic}) {
  const example = previewIndex[topic.title]?.[0];
  const [revision, setRevision] = useState(0);
  const Demo = topic.Demo ?? (example?.custom ? demos[example.id] : lazySamples.get(example?.id));

  return <>
    <div className="preview-controls">
      <Button label="Reset example" className="control preview-reset" onClick={() => setRevision(value => value + 1)} />
    </div>
    <div className="preview-stage" role="region" aria-label={topic.title + ' live preview'} data-preview={topic.patternId ?? example?.id}>
      <PreviewBoundary key={revision}>
        <Suspense fallback={<p role="status">Loading example…</p>}>
          <div className="preview-content">{topic.Demo ? <PatternPreview Demo={Demo} /> : <Demo />}</div>
        </Suspense>
      </PreviewBoundary>
    </div>
  </>;
}

function Measurements() {
  return <>
    <h4>Corner and spacing scale</h4>
    <ul className="measurement-list">{measurements.map(([name, radius, spacing]) =>
      <li key={name}><strong>{name}</strong><span>{radius}</span><span>{spacing}</span></li>
    )}</ul>
    <p className="guide-note">Subtract the inset from the outer corner to calculate the nested corner.</p>
  </>;
}

function Anatomy({elements}) {
  return <>
    <h4>Anatomy</h4>
    <dl className="anatomy-list">
      {elements.map((element, index) => <div key={element.name + '-' + index}>
        <dt>{element.name}</dt>
        <dd><Markdown>{element.description ?? ''}</Markdown></dd>
      </div>)}
    </dl>
  </>;
}

function TopicDetails({topic}) {
  const [tab, setTab] = useState('preview');
  const items = topic.apis.map(name => apis.get(name)).filter(Boolean);
  const api = items[0];
  const hasProperties = items.some(item => item.props.length || item.parameters?.length || item.returns?.length);
  const parent = topic.parent && guidesByTitle.get(topic.parent);

  return <>
    <p className="guide-group-label">{topic.group}</p>
    <h3 id="guide-title">{topic.title}</h3>
    {topic.use ? <p className="topic-description">{topic.use}</p>
      : api?.description && <Markdown className="topic-description">{api.description}</Markdown>}
    {hasProperties && <SlidingTabList className="topic-tabs" aria-label="Component details" value={tab} onChange={setTab}>
      <Tab value="preview" label="Preview" id="topic-tab-preview" panelId="topic-preview" />
      <Tab value="properties" label="Properties" id="topic-tab-properties" panelId="topic-properties" />
    </SlidingTabList>}
    <div id="topic-preview" role={hasProperties ? 'tabpanel' : undefined}
      aria-labelledby={hasProperties ? 'topic-tab-preview' : undefined} hidden={tab !== 'preview'}>
      <Preview topic={topic} />
      <div className="guide-detail">
        <h4>Usage</h4>
        {topic.guidance ? <p>{topic.guidance}</p> : parent && <p>{parent.guidance}</p>}
        {api?.description && topic.use && <Markdown className="upstream-usage">{api.description}</Markdown>}
        {api?.anatomy?.length > 0 && <Anatomy elements={api.anatomy} />}
        {topic.title === 'Overview' && <Measurements />}
        {items.length > 0 && <>
          <h4>Imports</h4>
          <CopyCode label="Import statement" value={items.map(item =>
            'import { ' + item.name + " } from '" + item.packagePath + "';"
          ).join('\n')} />
        </>}
      </div>
    </div>
    {hasProperties && <div id="topic-properties" role="tabpanel" aria-labelledby="topic-tab-properties" hidden={tab !== 'properties'} className="guide-detail guide-properties">
      {tab === 'properties' && items.filter(item => item.props.length || item.parameters?.length || item.returns?.length).map(item => <section key={item.name}>
        <h4>{item.name}</h4>
        {item.props.length > 0 && <PropertiesTable rows={item.props} label={item.label + ' properties'} />}
        {item.parameters?.length > 0 && <PropertiesTable rows={item.parameters} label={item.label + ' parameters'} heading="Parameter" />}
        {item.returns?.length > 0 && <PropertiesTable rows={item.returns} label={item.label + ' return values'} heading="Return value" />}
      </section>)}
    </div>}
  </>;
}

export function Guides() {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState(all);
  const [active, setActive] = useState(() => topicsByHash.get(location.hash)?.title ?? 'Overview');
  const reader = useRef(null);
  const term = query.trim().toLowerCase();
  const visible = topics.filter(topic => (group === all || topic.group === group) &&
    [topic.title, topic.parent, topic.group, ...topic.apis].some(value => value?.toLowerCase().includes(term)));
  const selected = visible.find(topic => topic.title === active) ?? visible[0];

  useEffect(() => {
    function syncToLocation() {
      const topic = topicsByHash.get(location.hash) ?? legacyTopics.get(location.hash);
      if (!topic) return;
      setActive(topic.title);
      setQuery('');
      setGroup(all);
      requestAnimationFrame(() => reader.current?.scrollIntoView({block:'start'}));
    }
    syncToLocation();
    window.addEventListener('hashchange', syncToLocation);
    return () => window.removeEventListener('hashchange', syncToLocation);
  }, []);

  function select(topic) {
    setActive(topic.title);
    history.pushState(null, '', topicHash(topic.title));
    if (window.matchMedia('(max-width: 46rem)').matches) {
      requestAnimationFrame(() => reader.current?.scrollIntoView({block:'start'}));
    }
  }

  return <Card className="specimen guide-card">
    <div className="filter-grid">
      <Field type="search" label="Search components" placeholder="Find a component or hook" value={query} onChange={setQuery} hasClear />
      <Field kind="select" label="Component group" options={filters} value={group} onChange={setGroup} />
    </div>
    <p className="result-count" role="status">{visible.length} {visible.length === 1 ? 'topic' : 'topics'}</p>
    {visible.length ? <div className="guide-layout">
      <nav className="guide-nav" aria-label="Component topics">
        {groups.map(name => {
          const items = visible.filter(item => item.group === name &&
            (!item.parent || term || item.parent === (selected.parent ?? selected.title)));
          if (!items.length) return null;
          return <div className="guide-nav-group" key={name}>
            <h3>{name}</h3>
            {items.map(topic => <button
              key={topic.title}
              className={'guide-nav-link' + (topic.parent ? ' guide-nav-child' : '')}
              aria-current={selected.title === topic.title ? 'true' : undefined}
              aria-controls="guide-reader"
              type="button"
              onClick={() => select(topic)}
            >{topic.title}</button>)}
          </div>;
        })}
      </nav>
      <article ref={reader} className="guide-reader" id="guide-reader" aria-labelledby="guide-title">
        <TopicDetails key={selected.title} topic={selected} />
      </article>
    </div> : <p className="empty">No topics match your filters.</p>}
  </Card>;
}

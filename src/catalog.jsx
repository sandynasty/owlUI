import {CopyCode} from './feedback-controls.jsx';
import React, {useState} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {Card} from '@astryxdesign/core/Card';
import {Markdown} from '@astryxdesign/core/Markdown';
import {Badge} from '@astryxdesign/core/Badge';
import {Field} from './system.jsx';
import {PropertiesTable} from './api-table.jsx';
import {liveTopicByApi, topicHash} from './topic-links.js';
import components from './component-index.json';

const pageSize = 16;
const categories = ['All categories', ...new Set(components.map(item => item.category).sort())];
export function Catalog() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(categories[0]);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const search = query.toLowerCase().trim();
  const matching = components.filter(item => (
    (category === categories[0] || item.category === category) &&
    [item.name, item.label, item.category, ...item.keywords].join(' ').toLowerCase().includes(search)
  ));
  const pageCount = Math.max(1, Math.ceil(matching.length / pageSize));

  function updateFilter(set, value) {
    set(value);
    setPage(1);
    setSelected(null);
  }

  return <Card className="specimen api-card">
    <header className="subsection-heading">
      <h3 id="api-title">Component API</h3>
      <p>{components.length} public Astryx APIs. Select a component to inspect its import and documented props.</p>
    </header>
    <div className="filter-grid">
      <Field type="search" label="Search APIs" placeholder="Try button, chart or dialog" value={query}
        onChange={value => updateFilter(setQuery, value)} hasClear />
      <Field kind="select" label="Category" options={categories} value={category} onChange={value => updateFilter(setCategory, value)} />
    </div>
    <p className="result-count" role="status">{matching.length} {matching.length === 1 ? 'component' : 'components'}</p>
    {matching.length === 0 ? <p className="empty">No components match your filters.</p> :
      <div className="catalog-list">
        {matching.slice((page - 1) * pageSize, page * pageSize).map(item => {
          const open = selected === item.name;
          const panelId = 'api-' + item.name;
          return <article className="catalog-entry" key={item.name}>
            <button type="button" className="catalog-row" aria-expanded={open} aria-controls={panelId}
              onClick={() => setSelected(open ? null : item.name)}>
              <span>{item.label}</span>
              <span className="catalog-row-meta">
                {liveTopicByApi.has(item.name) && <Badge label="Live specimen" className="status-badge" />}
                <span className="catalog-category">{item.category}</span>
                <span className="disclosure" aria-hidden="true">{open ? '−' : '+'}</span>
              </span>
            </button>
            <div id={panelId} className="api-details" hidden={!open}>
              {open && <>
                {item.description && <Markdown className="api-description">{item.description}</Markdown>}
                <CopyCode label="Import statement" value={'import { ' + item.name + " } from '" + item.packagePath + "';"} />
                {liveTopicByApi.has(item.name) && <p><a href={topicHash(liveTopicByApi.get(item.name))}>Open live example</a></p>}
                {item.props.length > 0 && <PropertiesTable rows={item.props} label={item.label + ' props'} />}
                {item.example && <details className="api-example">
                  <summary>{item.example.label ?? 'Usage example'}</summary>
                  <CopyCode value={item.example.code.trim()} />
                </details>}
              </>}
            </div>
          </article>;
        })}
      </div>}
    {pageCount > 1 && <nav className="pagination" aria-label="Component pages">
      <Button className="control" label="Previous" isDisabled={page === 1} onClick={() => {setSelected(null); setPage(page - 1);}} />
      <span>Page {page} of {pageCount}</span>
      <Button className="control" label="Next" isDisabled={page === pageCount} onClick={() => {setSelected(null); setPage(page + 1);}} />
    </nav>}
  </Card>;
}

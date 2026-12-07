import React from 'react';
import {Markdown} from '@astryxdesign/core/Markdown';

export function PropertiesTable({rows, label, heading = 'Prop'}) {
  return <div className="api-table-scroll" tabIndex={0} role="region" aria-label={label}>
    <table className="api-table">
      <thead><tr><th scope="col">{heading}</th><th scope="col">Type and description</th><th scope="col">Default</th></tr></thead>
      <tbody>{rows.map((prop, index) => <tr key={prop.name + '-' + index}>
        <th scope="row"><code>{prop.name}</code>{prop.required && <small>Required</small>}</th>
        <td><code>{prop.type ?? '—'}</code>
          {prop.description && <Markdown className="prop-description">{prop.description}</Markdown>}
        </td>
        <td><code>{prop.default == null ? '—' : String(prop.default)}</code></td>
      </tr>)}</tbody>
    </table>
  </div>;
}

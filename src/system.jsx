import React from 'react';
import {InternationalizationProvider} from '@astryxdesign/core/i18n';
import {Theme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral/built';
import {TextInput} from '@astryxdesign/core/TextInput';
import {TextArea} from '@astryxdesign/core/TextArea';
import {NumberInput} from '@astryxdesign/core/NumberInput';
import {Selector} from '@astryxdesign/core/Selector';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import '@astryxdesign/theme-neutral/theme.css';
import './tokens.css';
import './theme.css';

export function WorkbenchTheme({mode = 'system', children}) {
  return <InternationalizationProvider locale="en-SG">
    <Theme theme={neutralTheme} mode={mode}>{children}</Theme>
  </InternationalizationProvider>;
}

export function Field({kind = 'text', containerClassName = '', controlClassName = '', ...props}) {
  const Input = {
    text: TextInput,
    multiline: TextArea,
    number: NumberInput,
    select: Selector,
  }[kind] ?? TextInput;

  return <Input
    width="100%"
    statusVariant="detached"
    {...(kind === 'select' ? {placement: 'below'} : {})}
    {...props}
    containerClassName={['field', containerClassName].filter(Boolean).join(' ')}
    controlClassName={['field-control', controlClassName].filter(Boolean).join(' ')}
  />;
}

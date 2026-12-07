import React, {useRef, useState} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {CheckIndicator, CheckboxIndicator, RadioIndicator} from '@astryxdesign/core/Indicator';
import {ChatComposer, ChatComposerInput, ChatDictationButton, useChatDictation, ChatLayout, ChatMessage, ChatMessageBubble, ChatMessageList, ChatComposerTokenElement} from '@astryxdesign/core/Chat';
import {BaseTypeahead, createStaticSource} from '@astryxdesign/core/Typeahead';
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog';
import {Drawer} from '@astryxdesign/core/Drawer';
import {DropdownMenu, DropdownMenuItem} from '@astryxdesign/core/DropdownMenu';
import {useToast} from '@astryxdesign/core/Toast';
import {RichTextEditor, RichTextEditorAutoLinkPlugin, RichTextView, markdownToEditorStateJSON} from '@astryxdesign/richtext';
import {Field} from './system.jsx';
import {FieldSpecimen, RichTextSpecimen, TablePattern, ActivityTabs} from './specimens.jsx';

export function LayoutScale() {
  const [inset, setInset] = useState(4);
  const [radius, setRadius] = useState(18);
  const inner = Math.max(0, radius - inset);
  return <div className="demo-stack">
    <div className="radius-specimen" style={{padding: inset, borderRadius: radius}}>
      <div style={{borderRadius: inner}}>Outer {radius}px · inset {inset}px · inner {inner}px</div>
    </div>
    <Field kind="number" label="Outer corner, px" min={8} max={40} value={radius} onChange={setRadius} hasNumberSteppers />
    <Field kind="number" label="Inset, px" min={0} max={24} value={inset} onChange={setInset} hasNumberSteppers />
  </div>;
}

export function IndicatorStates() {
  const states = ['unchecked', 'checked', 'indeterminate'];
  const [state, select] = useState('unchecked');
  const selected = state === 'unchecked' ? 'unchecked' : 'checked';
  return <div className="demo-stack">
    <Field kind="select" label="Indicator state" options={states} value={state} onChange={select} />
    <div className="indicator-specimen">
      <p><CheckboxIndicator state={state} /> Checkbox</p>
      <p><RadioIndicator state={selected} /> Radio</p>
      <p><CheckIndicator state={selected} /> Check mark</p>
    </div>
  </div>;
}

const frameworks = [{id:'react', label:'React'}, {id:'remix', label:'Remix'}, {id:'vue', label:'Vue'}];
const frameworksSource = createStaticSource(frameworks);

export function WorkbenchBaseTypeahead() {
  const anchorRef = useRef(null);
  const [value, setValue] = useState(null);
  return <div className="demo-stack">
    <div ref={anchorRef} className="field-control base-typeahead-field">
      <BaseTypeahead aria-label="Search frameworks" placeholder="Search frameworks"
        anchorRef={anchorRef} searchSource={frameworksSource} value={value} onChange={setValue}
        hasEntriesOnFocus debounceMs={0}
        renderItem={item => <span>{item.label}<small> UI framework</small></span>} />
    </div>
    <p role="status">{value ? value.label + ' selected' : 'Choose a framework'}</p>
  </div>;
}

export function ChatDictation() {
  const inputRef = useRef(null);
  const [sent, saveMessage] = useState('');
  const [error, setError] = useState('');
  const dictation = useChatDictation({
    inputRef,
    onStart: () => setError(''),
    onError: () => setError('Voice input could not start. Check browser support and microphone permission.'),
  });
  return <div className="demo-stack">
    <p className="demo-hint">Use the microphone to dictate, or type a message.</p>
    <ChatComposer
      onSubmit={saveMessage}
      input={<ChatComposerInput handleRef={inputRef} placeholder="Type a message" />}
      sendActions={<ChatDictationButton dictation={dictation} isHiddenWhenUnsupported={false} />}
    />
    {!dictation.isSupported && <p className="demo-hint">Voice input is unavailable in this browser. You can still type and send.</p>}
    {error && <p role="alert">{error}</p>}
    {sent && <p role="status">Sent: {sent}</p>}
  </div>;
}

export function WorkbenchChat() {
  const [messages, setMessages] = useState([]);
  return <div className="demo-conversation">
    <ChatLayout composer={<ChatComposer placeholder="Type a message"
      onSubmit={message => setMessages(history => [...history, message])} />}>
      <ChatMessageList>
        <ChatMessage sender="assistant"><ChatMessageBubble variant="ghost">
          What would you like to add to this workspace?
        </ChatMessageBubble></ChatMessage>
        {messages.map((message, index) => <ChatMessage key={index} sender="user">
          <ChatMessageBubble>{message}</ChatMessageBubble>
        </ChatMessage>)}
      </ChatMessageList>
    </ChatLayout>
  </div>;
}

export function WorkbenchTable() { return <TablePattern />; }

export function WorkbenchChatToken() {
  const [token, setToken] = useState('@research');
  return <div className="demo-stack">
    <Field kind="select" label="Mention" value={token} onChange={setToken} options={['@design', '@research', '@operations']} />
    <p>Send this update to <ChatComposerTokenElement token={{value: token, label: token}} /></p>
  </div>;
}

const notes = markdownToEditorStateJSON('## Release notes\n\nThe **Katong pop-up** opens on Saturday. Set collection times in SGT.');

export function RichTextLinks() {
  const [state, setState] = useState('');
  return <div className="demo-stack">
    <RichTextEditor label="Link to a resource" placeholder="Type a URL followed by a space"
      minHeight={96} plugins={<RichTextEditorAutoLinkPlugin />}
      onChange={next => setState(JSON.stringify(next.toJSON()))} />
    {state && <RichTextView value={state} aria-label="Linked text preview" />}
  </div>;
}

export function RichTextReading() {
  return <div className="demo-stack"><RichTextView value={notes} aria-label="Release notes" /></div>;
}

export function RichTextFormatting() {
  return <RichTextSpecimen />;
}

export function WorkbenchSelector() {
  const [region, setRegion] = useState('Singapore');
  return <div className="demo-stack">
    <Field kind="select" label="Workspace region" value={region} onChange={setRegion}
      options={['Singapore', 'Central Region', 'East Region', 'North Region', 'North-East Region', 'West Region']} />
    <p role="status">Selected region: {region}</p>
  </div>;
}

export function WorkbenchTextInput() { return <FieldSpecimen />; }

export function WorkbenchTextArea() {
  const [value, setValue] = useState('');
  return <div className="demo-stack">
    <Field kind="multiline" label="Project note" value={value} onChange={setValue}
      rows={4} maxLength={160} htmlMaxLength={160} placeholder="Write a short update" />
  </div>;
}

export function WorkbenchNumberInput() {
  const [seats, setSeats] = useState(4);
  return <div className="demo-stack"><Field kind="number" label="Seats" value={seats} onChange={setSeats}
    min={1} max={50} hasNumberSteppers /></div>;
}

export function WorkbenchMenu() {
  const notify = useToast();
  return <DropdownMenu button={{label:'Row actions', className:'control'}} alignment="start" className="work-menu">
    <DropdownMenuItem label="Duplicate" onClick={() => notify({body:'Row duplicated'})} />
    <DropdownMenuItem label="Archive" onClick={() => notify({body:'Row archived'})} />
  </DropdownMenu>;
}

export function WorkbenchDialog() {
  const [open, setOpen] = useState(false);
  const notify = useToast();
  return <>
    <Button label="Open confirmation" className="control" onClick={() => setOpen(true)} />
    <Dialog isOpen={open} onOpenChange={setOpen} width={460} className="work-dialog glass-panel">
      <DialogHeader title="Archive this document?" onOpenChange={setOpen} />
      <p>You can restore it from the archive.</p>
      <div className="action-row dialog-actions">
        <Button label="Cancel" className="control" onClick={() => setOpen(false)} />
        <Button label="Archive document" className="control primary" onClick={() => {
          setOpen(false);
          notify({body: 'Document archived'});
        }} />
      </div>
    </Dialog>
  </>;
}

export function WorkbenchDrawer() {
  const [open, setOpen] = useState(false);
  return <>
    <Button label="Show history" className="control" onClick={() => setOpen(true)} />
    <Drawer label="Document history" isOpen={open} onOpenChange={setOpen} width={440} className="glass-panel work-drawer">
      <header className="drawer-heading"><h3>Document history</h3><Button label="Close" className="control" onClick={() => setOpen(false)} /></header>
      <p>Published by Design</p><p>Draft saved by Research</p>
    </Drawer>
  </>;
}

export function WorkbenchTabs() { return <div className="demo-stack"><ActivityTabs /></div>; }

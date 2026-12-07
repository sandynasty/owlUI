// Copy confirmation and measured tab indicator adapted from beUI.
// Copyright (c) 2026 Saurabh Chauhan. MIT license, see THIRD-PARTY-NOTICES.txt.
import React, {createContext, useContext, useEffect, useLayoutEffect, useRef, useState} from 'react';
import {Check, Copy} from 'lucide-react';
import {TabList} from '@astryxdesign/core/TabList';
import {Switch} from '@astryxdesign/core/Switch';
import {getAudioContext} from './beui/lib/audio-context';
import {SoundProvider, useSound} from './beui/lib/sound';
import {copySound} from './beui/lib/sounds/copy';
import {tapSound} from './beui/lib/sounds/tap';
import {selectSound} from './beui/lib/sounds/select';
import {successSound} from './beui/lib/sounds/success';
import {sendSound} from './beui/lib/sounds/send';
import {warningSound} from './beui/lib/sounds/warning';
import {toggleOnSound, toggleOffSound} from './beui/lib/sounds/toggle';
import {lastPlaybackTime} from './beui/lib/sounds/engine';

const SoundContext = createContext(null);
const soundPreference = 'workbench-interaction-audio';
export function InteractionSoundProvider({children}) {
  const [enabled, setEnabled] = useState(() => {
    try { return localStorage.getItem(soundPreference) !== 'off'; } catch { return true; }
  });
  useEffect(() => {
    if (!enabled) return;
    function cue(event) {
      const control = event.target.closest?.('button,a[href],summary,select,[role="tab"],[role="option"],[role^="menuitem"],[role="switch"],[role="radio"],input[type="checkbox"],input[type="radio"]');
      if (!control || control.closest('[disabled],[aria-disabled="true"],[data-native-sounds]') ||
          performance.now() - lastPlaybackTime() < 32 || control.matches('select')) return;
      const recipe = control.matches('[role="switch"],input[type="checkbox"]')
        ? (control.checked ?? control.getAttribute('aria-checked') === 'true') ? toggleOnSound : toggleOffSound
        : control.matches('[role="tab"],[role="option"],[role^="menuitem"],[role="radio"],input[type="radio"]') ? selectSound : tapSound;
      try { recipe.play({volume:.34}); } catch { /* Continue the interaction without audio. */ }
    }
    function selection(event) {
      if (event.target.matches?.('select')) {
        try { selectSound.play({volume:.34}); } catch { /* Continue the interaction without audio. */ }
      }
    }
    document.addEventListener('click',cue);
    document.addEventListener('change',selection);
    return () => {
      document.removeEventListener('click',cue);
      document.removeEventListener('change',selection);
    };
  }, [enabled]);
  function change(value) {
    setEnabled(value);
    try { localStorage.setItem(soundPreference, value ? 'on' : 'off'); } catch { /* session preference still applies */ }
  }
  return <SoundContext.Provider value={{enabled, change}}>
    <SoundProvider enabled={enabled} volume={.36}>{children}</SoundProvider>
  </SoundContext.Provider>;
}

export function useInteractionSound() { return useContext(SoundContext)?.enabled ?? false; }

export function InteractionSoundSetting() {
  const {enabled, change} = useContext(SoundContext);
  return <Switch label="Interaction sounds" value={enabled} onChange={change} className="workbench-sound-toggle" />;
}

export function SoundSamples() {
  const enabled = useInteractionSound();
  return <div className="action-row" data-native-sounds>
    {[tapSound, selectSound, toggleOnSound, toggleOffSound, copySound, sendSound, successSound, warningSound].map(sound =>
      <button type="button" className="control" key={sound.name} disabled={!enabled} onClick={() => sound.play({volume:.7})}>{sound.name}</button>
    )}
    {!enabled && <p>Turn on interaction sounds in Foundations to listen.</p>}
  </div>;
}

export function CopyCode({value, label = 'Code'}) {
  const [state, setState] = useState('idle');
  const timer = useRef(null);
  const epoch = useRef(0);
  const enabled = useContext(SoundContext)?.enabled;
  const playCopy = useSound(copySound);
  useEffect(() => () => {
    clearTimeout(timer.current);
    epoch.current++;
  }, [value]);

  async function copy() {
    const request = ++epoch.current;
    clearTimeout(timer.current);
    setState('pending');
    if (enabled) {
      try { getAudioContext(); } catch { /* Audio support is independent of clipboard access. */ }
    }
    try {
      await navigator.clipboard.writeText(value);
      if (request !== epoch.current) return;
      setState('copied');
      timer.current = setTimeout(() => setState('idle'), 1600);
      try { playCopy(); } catch { /* The copy has already succeeded. */ }
    } catch {
      if (request === epoch.current) setState('error');
    }
  }

  return <figure className="copy-code">
    <figcaption className="copy-heading">
      <span>{label}</span>
      <button type="button" className="control copy-button" onClick={copy} data-native-sounds
        aria-label="Copy code" aria-busy={state === 'pending'} data-state={state}>
        <span className="copy-icon" aria-hidden="true"><Copy size={15} className="copy-idle-icon" /><Check size={15} className="copy-done-icon" /></span>
        <span>{state === 'copied' ? 'Copied' : 'Copy'}</span>
      </button>
    </figcaption>
    <pre aria-label={label}><code>{value}</code></pre>
    <p className={state === 'error' ? 'copy-error' : 'sr-copy'} role="status">
      {state === 'copied' ? 'Copied to clipboard.' : state === 'error' ? 'Clipboard access failed. Select the code to copy it manually.' : ''}
    </p>
  </figure>;
}

export function SlidingTabList({value, className = '', children, ...props}) {
  const root = useRef(null);
  useLayoutEffect(() => {
    const host = root.current;
    const tabs = [...host.querySelectorAll('[role="tab"]')];
    const selected = tabs.find(tab => tab.getAttribute('aria-selected') === 'true');
    if (!selected) return;

    function measure() {
      const bounds = selected.getBoundingClientRect();
      const container = host.getBoundingClientRect();
      if (!bounds.width) return;
      host.style.setProperty('--indicator-x', (bounds.left - container.left) + 'px');
      host.style.setProperty('--indicator-y', (bounds.bottom - container.top - 2) + 'px');
      host.style.setProperty('--indicator-width', bounds.width + 'px');
      host.dataset.indicatorReady = 'true';
    }

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    tabs.forEach(tab => observer.observe(tab));
    host.addEventListener('scroll', measure, true);
    return () => {
      observer.disconnect();
      host.removeEventListener('scroll', measure, true);
    };
  }, [value]);

  return <div className={'sliding-tabs ' + className} ref={root}>
    <TabList role="tablist" value={value} {...props}>{children}</TabList>
    <span className="sliding-indicator" aria-hidden="true" />
  </div>;
}

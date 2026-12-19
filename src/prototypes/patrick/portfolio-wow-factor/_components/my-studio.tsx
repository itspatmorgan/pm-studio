import { useRef, useState } from 'react';
import { installationPrompt } from '@/systems/website/components/design-studio';
import { useDark } from '@/systems/website/components/theme-hooks';
import { Clip, type Beat } from './clip';
import dayStill from '../hosted-media/studio.jpg';
import day from '../hosted-media/studio.mp4';
import nightStill from '../hosted-media/studio-dark.jpg';
import night from '../hosted-media/studio-dark.mp4';

// Design Studio in use: a short tour of Patrick's own, following one experiment from the shelf to its versions.

const beats: Beat[] = [
  { at: 0, say: 'Every idea in one place' },
  { at: 3.3, say: 'Prototypes you can use' },
  { at: 10.15, say: 'Canvases to think on' },
  { at: 16.75, say: 'Every version, kept' },
];

export function StudioTour() {
  const root = useRef<HTMLDivElement>(null);
  const dark = useDark(root);
  return (
    <div ref={root}>
      <Clip key={dark ? 'night' : 'day'} src={dark ? night : day} poster={dark ? nightStill : dayStill} beats={beats} label="A tour of my Design Studio" />
    </div>
  );
}

/** Copies the prompt that has a coding agent set up a Design Studio. */
export function CopyPrompt() {
  const [said, setSaid] = useState('');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(installationPrompt);
      setSaid('Copied. Paste it into your agent');
    } catch {
      setSaid("Couldn't copy. Use How it works");
    }
    window.setTimeout(() => setSaid(''), 2600);
  };
  return (
    <button type="button" onClick={copy} aria-live="polite" className="cursor-pointer rounded-full bg-foreground px-5 py-2.5 text-[14px] text-background transition-opacity hover:opacity-85">
      {said || 'Copy setup prompt'}
    </button>
  );
}

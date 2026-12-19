import { useRef, useState } from 'react';
import { installationPrompt } from '@/systems/website/components/design-studio';
import { useDark } from '@/systems/website/components/theme-hooks';
import { CropMarks, STUDIO } from './book';
import studioPoster from '../assets/live/studio.webp';

// Patrick's own Design Studio, the published one, running in the page. The tabs go to real places in it, so a visitor
// sees an experiment where it's made: beside its files, its notes and its earlier versions.

const places = [
  { name: 'Home', path: '/' },
  { name: 'Rua dos Azulejos', path: '/prototypes/fjyyzgfcb0h6dd6e/artifacts/k7m4p9r2v5w8x3z6' },
  { name: 'How it was made', path: '/prototypes/fjyyzgfcb0h6dd6e/artifacts/r1aknvcgepcmsxvj' },
  { name: 'Pattern Engine', path: '/prototypes/vjwrvf5t8z1cbwy3/artifacts/tc3b4fm8y98jv6nx' },
];

export function MyStudio() {
  const root = useRef<HTMLDivElement>(null);
  const dark = useDark(root);
  const [at, setAt] = useState(0);
  const [inside, setInside] = useState(false);
  const [loaded, setLoaded] = useState('');
  const src = `${STUDIO}${places[at].path}?studio-frame=studio&studio-theme=${dark ? 'dark' : 'light'}`;
  return (
    <div ref={root} className="relative">
      <CropMarks />
      <div className="border border-foreground/15 bg-background">
        <div className="flex items-center gap-x-5 border-b border-foreground/15 px-4 sm:px-5">
          <div role="group" aria-label="Places in the studio" className="flex min-w-0 flex-1 gap-x-5 overflow-x-auto [scrollbar-width:none]">
            {places.map((p, i) => (
              <button key={p.name} type="button" onClick={() => setAt(i)} aria-pressed={i === at} className={`-mb-px cursor-pointer border-b py-3 text-[13px] whitespace-nowrap transition-colors ${i === at ? 'border-foreground text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
                {p.name}
              </button>
            ))}
          </div>
          <a href={`${STUDIO}${places[at].path}`} target="_blank" rel="noopener noreferrer" className="hidden font-mono text-[11px] whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground md:block">
            studio.itspatmorgan.com ↗
          </a>
        </div>
        <div className="relative h-[min(72svh,760px)] overflow-hidden">
          {at === 0 && <img src={studioPoster} alt="" className="absolute inset-0 size-full object-cover object-top" />}
          <iframe
            key={src}
            src={src}
            title={`Patrick's studio: ${places[at].name}`}
            loading="lazy"
            onLoad={() => setLoaded(src)}
            className={`absolute inset-0 size-full border-0 transition-opacity duration-500 ${loaded === src ? 'opacity-100' : 'opacity-0'} ${inside ? '' : 'pointer-events-none'}`}
          />
          {inside ? (
            <button type="button" onClick={() => setInside(false)} className="absolute right-4 bottom-4 cursor-pointer rounded-full bg-black/55 px-3.5 py-1.5 text-[13px] text-white backdrop-blur-sm transition-colors hover:bg-black/70">
              Step out
            </button>
          ) : (
            <button type="button" onClick={() => setInside(true)} aria-label="Look around my studio" className="absolute inset-0 flex cursor-pointer items-end justify-end p-4">
              <span className="rounded-full bg-black/55 px-3.5 py-1.5 text-[13px] text-white backdrop-blur-sm">Look around →</span>
            </button>
          )}
        </div>
      </div>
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
      setSaid("Couldn't copy. Use Get Design Studio");
    }
    window.setTimeout(() => setSaid(''), 2600);
  };
  return (
    <button type="button" onClick={copy} aria-live="polite" className="cursor-pointer rounded-full bg-foreground px-5 py-2.5 text-[14px] text-background transition-opacity hover:opacity-85">
      {said || 'Copy setup prompt'}
    </button>
  );
}

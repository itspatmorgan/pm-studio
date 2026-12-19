import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Doc, Flow, Inbox, installationPrompt, StudioAsk } from '@/systems/website/components/design-studio';
import { measure, serif } from './book';
import { Go, Item, Plate } from './grid';
import { Scene } from './scene';

// Design Studio, shown: ask for something and watch it appear, then one idea as it goes from a brief to a working
// prototype, then how to have one. The demo and the four pictures are the product's own, drawn live.

const SITE = 'https://itspatmorgan.com';

/** A close crop of a real screen: `width` of it, scaled to fill a square, so it reads at a glance. */
function Piece({ width = 320, children }: { width?: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const size = new ResizeObserver(() => setScale(el.clientWidth / width));
    size.observe(el);
    return () => size.disconnect();
  }, [width]);
  return (
    <div ref={ref} inert aria-hidden="true" className="relative aspect-square overflow-hidden border border-foreground/20">
      <div className="cs-page sc ds-landing absolute top-0 left-0 origin-top-left" style={{ width, height: width, maxWidth: 'none', margin: 0, padding: 0, transform: `scale(${scale})` }}>
        <div className="sc-os ss-os" style={{ display: 'block', width: '100%', height: '100%', border: 0, borderRadius: 0, boxShadow: 'none' }}>
          {children}
        </div>
      </div>
    </div>
  );
}

const screen = (lofi: boolean) => (
  <div className={`ss-app ${lofi ? 'is-lofi' : ''}`} style={{ width: 900 }}>
    <Inbox />
  </div>
);

const stages = [
  { name: 'Brief', show: <Doc /> },
  { name: 'Flow', show: <div style={{ position: 'absolute', left: -190, top: -166, width: 900, height: 640 }}><Flow /></div> },
  { name: 'Wireframe', show: screen(true) },
  { name: 'Prototype', show: screen(false) },
];

export function DesignStudio() {
  return (
    <>
      <Item
        first
        name="Ask, and watch it appear"
        action={{ label: 'Read the case study', href: `${SITE}/work/design-studio` }}
        figure={
          <Plate>
            <div className="texture-bg relative aspect-square overflow-hidden md:aspect-[5/3]">
              <div className="absolute inset-x-[5%] -top-[5%] bottom-0 [container-type:inline-size]">
                <Scene show={StudioAsk} product="sc ds-landing" />
              </div>
            </div>
          </Plate>
        }
      >
        I designed and built the place where Sublime’s product team prototypes. About 12 people have made hundreds of prototypes in it.
      </Item>
      <ul className={`${measure} mt-12 grid grid-cols-2 gap-x-4 gap-y-8 md:mt-16 md:grid-cols-4 md:gap-x-10`}>
        {stages.map(s => (
          <li key={s.name}>
            <p className="mb-3 text-[14px]">{s.name}</p>
            <Piece>{s.show}</Piece>
          </li>
        ))}
      </ul>
      <Item
        name="Make one of your own"
        action={
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <CopyPrompt />
            <Go label="View on GitHub" href="https://github.com/itspatmorgan/design-studio" />
          </div>
        }
        figure={
          <div>
            <p className={`${serif} max-w-[24ch] text-[1.75rem] leading-[1.15] tracking-[-0.01em] md:text-[2.125rem]`}>“We have essentially replaced Figma with this at Sublime.”</p>
            <a href="https://x.com/JoeSalowitz/status/2114915923283120187" target="_blank" rel="noopener noreferrer" className="group mt-5 inline-flex items-center gap-3 text-[13px] leading-tight">
              <img src={`${SITE}/images/profiles/joe.avif`} alt="" className="size-9 rounded-full object-cover" loading="lazy" />
              <span>
                <span className="underline decoration-foreground/25 underline-offset-[3px] group-hover:decoration-foreground">Joe Salowitz</span>
                <span className="block text-muted-foreground">Product Designer at Sublime</span>
              </span>
            </a>
          </div>
        }
      >
        It’s open source. Give this prompt to your agent and it sets one up.
      </Item>
    </>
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
      setSaid("Couldn't copy. Try GitHub");
    }
    window.setTimeout(() => setSaid(''), 2600);
  };
  return (
    <button type="button" onClick={copy} aria-live="polite" className="cursor-pointer rounded-full bg-foreground px-5 py-2.5 text-[14px] text-background transition-opacity hover:opacity-85">
      {said || 'Copy setup prompt'}
    </button>
  );
}

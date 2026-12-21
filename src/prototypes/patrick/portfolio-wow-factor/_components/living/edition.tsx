import { useEffect, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { articleVisual, themeFamilies } from '@/systems/website/components/pattern-engine';
import { useDark } from '@/systems/website/components/theme-hooks';
import { Art } from '../art';
import { epigraph, featured } from '../content';
import { clock, skyAt, tiles, useLisbon } from './figures';
import { makes } from './parts';
import { ATTACKS, isLive, judge } from './sieve';
import { useReading } from './words';
import styles from './living.module.css';
import wow from '../wow.module.css';
import street from '../../hosted-media/rua/street-day.webp';
import golden from '../../hosted-media/rua/street-golden.webp';
import dusk from '../../hosted-media/rua/street-dusk.webp';
import night from '../../hosted-media/rua/street-night.webp';

// The reader's own copy. Its cover is drawn from their name, so there's one like it for each name, and it prints as a small
// book with the figures as they left them. The name never leaves the page.

const families = Object.keys(themeFamilies);
/** The same name always gets the same drawing. */
export function coverFor(name: string) {
  const id = name.trim().toLowerCase() || 'reader';
  return articleVisual(id, families[[...id].reduce((n, c) => n + c.charCodeAt(0), 0) % families.length]);
}

type Pictures = Record<string, string>;
const frames = (n: number) => new Promise<void>(done => {
  const next = () => (n-- > 0 ? requestAnimationFrame(next) : done());
  next();
});

export function Edition() {
  const { now, set } = useReading();
  const root = useRef<HTMLDivElement>(null);
  const [pictures, setPictures] = useState<Pictures | null>(null);
  const [busy, setBusy] = useState(false);
  // The cover changes once the typing rests.
  const [named, setNamed] = useState(now.name);
  useEffect(() => {
    const t = window.setTimeout(() => setNamed(now.name), 280);
    return () => window.clearTimeout(t);
  }, [now.name]);
  const art = coverFor(named);
  const dark = useDark(root);

  const print = async () => {
    setBusy(true);
    const page = root.current?.closest<HTMLElement>('[data-color-mode]');
    const mode = page?.dataset.colorMode;
    // It's printed in ink on white, so the figures are drawn that way first.
    if (page && mode === 'dark') page.dataset.colorMode = 'light';
    await frames(12);
    const taken: Pictures = {};
    root.current?.closest('[data-book]')?.querySelectorAll<HTMLCanvasElement>('canvas[data-figure]').forEach(c => {
      if (c.width) taken[c.dataset.figure!] = c.toDataURL();
    });
    taken.cover = await drawCover(art);
    const rules = document.createElement('style');
    rules.textContent = '@page{size:5.5in 8.5in;margin:0}@media print{html,body{height:auto!important;overflow:visible!important;background:#fff!important}body>*:not([data-edition]){display:none!important}}@media screen{[data-edition]{position:fixed;left:-99in;top:0}}';
    document.head.append(rules);
    flushSync(() => setPictures(taken));
    const copy = document.querySelector('[data-edition]');
    await Promise.all([...(copy?.querySelectorAll('img') ?? [])].map(i => i.decode().catch(() => {})));
    const done = () => {
      window.removeEventListener('afterprint', done);
      rules.remove();
      setPictures(null);
      setBusy(false);
      if (page && mode) page.dataset.colorMode = mode;
    };
    window.addEventListener('afterprint', done);
    window.print();
  };
  return (
    <div ref={root} className="grid items-center gap-x-16 gap-y-12 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <label className={`${wow.newsreader} block`}>
          <span className={styles.say}>This copy was drawn for</span>
          <input value={now.name} onChange={e => set({ name: e.target.value })} maxLength={28} placeholder="your name" autoComplete="off" spellCheck={false} className={`${styles.name} mt-3`} />
        </label>
        <div data-pen="across" data-pull="320" className="h-0" />
        <p className="mt-7 max-w-[46ch] text-[15px] leading-relaxed text-pretty text-muted-foreground">The cover comes from your name, and the pages keep the figures the way you left them. Your name stays on this page.</p>
        <button type="button" onClick={print} disabled={busy} className="mt-7 cursor-pointer rounded-full bg-foreground px-6 py-3 text-[15px] text-background transition-opacity hover:opacity-85 disabled:opacity-50">
          Print your copy
        </button>
      </div>
      <div className="relative z-1 mx-auto w-full max-w-[330px] lg:col-span-4 lg:col-start-9">
        <div className={`${styles.cover} relative flex aspect-[5.5/8.5] flex-col border border-foreground/15 bg-background`}>
          <div className="relative flex-1 overflow-hidden">
            <Art key={dark ? 'd' : 'l'} visual={art} fps={30} pointer={false} />
          </div>
          <div className={`${wow.newsreader} border-t border-foreground/15 px-6 pt-5 pb-6`}>
            <p className="text-[1.75rem] leading-none tracking-[-0.02em]">Patrick Morgan</p>
            <p className="mt-2 min-h-[1.3em] truncate text-[15px] text-muted-foreground italic">{now.name.trim() ? `Drawn for ${now.name.trim()}` : 'A designer who builds'}</p>
          </div>
        </div>
      </div>
      {pictures && createPortal(<Copy pictures={pictures} />, document.body)}
    </div>
  );
}

/** The cover's drawing at print size, taken the moment it's drawn. */
async function drawCover(art: ReturnType<typeof coverFor>) {
  const { createPatternRenderer, patternById } = await import('@/systems/website/components/pattern-engine');
  const pattern = patternById(art.pattern);
  if (!pattern) return '';
  const canvas = document.createElement('canvas');
  Object.assign(canvas.style, { position: 'fixed', left: '0', top: '0', width: '760px', height: '900px', zIndex: '-1', opacity: '0.01' });
  document.body.append(canvas);
  try {
    const r = createPatternRenderer(canvas, { pattern, seed: art.seed, theme: 'light', motion: false, pointer: false, colors: { bg: '#ffffff' } });
    await frames(4);
    r.renderAt();
    const url = canvas.toDataURL('image/jpeg', 0.94);
    r.dispose();
    return url;
  } catch {
    return '';
  } finally {
    canvas.remove();
  }
}

function Copy({ pictures }: { pictures: Pictures }) {
  const { now } = useReading();
  const lisbon = useLisbon();
  const hour = now.hour ?? lisbon;
  const score = judge(now);
  const live = isLive(now);
  const name = now.name.trim();
  const serif = wow.newsreader;
  const clauses = [now.qr && 'a QR code', now.payroll && 'payroll wording', `a sender’s domain under ${now.days} days old`].filter(Boolean) as string[];
  const sky = skyAt(hour);
  const lit = sky.includes('lamps') ? night : sky.includes('blue') ? dusk : sky.includes('gold') ? golden : street;
  const Figure = ({ id, className = '' }: { id: string; className?: string }) => (pictures[id] ? <img src={pictures[id]} alt="" className={className} style={{ width: '100%' }} /> : null);
  return (
    <div data-edition className={styles.print}>
      <section className={styles.sheet} style={{ padding: 0 }}>
        {pictures.cover && <img src={pictures.cover} alt="" style={{ width: '100%', height: '6.6in', objectFit: 'cover' }} />}
        <div className={serif} style={{ padding: '0.36in 0.6in' }}>
          <p style={{ fontSize: '30pt', lineHeight: 1, letterSpacing: '-0.02em' }}>Patrick Morgan</p>
          <p style={{ marginTop: '0.12in', fontStyle: 'italic', color: '#6f655b' }}>{name ? `Drawn for ${name}` : 'A designer who builds'}</p>
        </div>
      </section>
      <section className={styles.sheet}>
        <div style={{ width: '3.1in', margin: '0 auto 0.5in' }}>
          <Figure id="portrait" />
        </div>
        <p className={serif} style={{ fontSize: '15pt', lineHeight: 1.4 }}>I’m a designer who builds. I design AI agents that stop email attacks, and I make tools and products of my own.</p>
        <p className={serif} style={{ marginTop: 'auto', fontStyle: 'italic' }}>{epigraph.english}</p>
        <p className={styles.small}>{epigraph.source}</p>
      </section>
      <section className={styles.sheet}>
        <h2 className={serif}>An AI agent for email security</h2>
        <p className={serif}>ADÉ writes a rule to stop the next attack: quarantine any email with {clauses.length > 2 ? `${clauses.slice(0, -1).join(', ')} and ${clauses.at(-1)}` : clauses.join(' and ')}.</p>
        <div style={{ margin: '0.3in 0 0.08in' }}>
          <div style={{ position: 'relative' }}>
            <Figure id="sieve" />
            <div style={{ position: 'absolute', left: 0, right: 0, top: '47%', height: '0.75pt', background: '#6d4a30' }} />
          </div>
        </div>
        <p className={styles.small}>Above the line, stopped. Below it, delivered. Solid is an attack, open is good email. Two weeks of sample email.</p>
        <p className={serif} style={{ marginTop: '0.26in' }}>
          This one stops {score.caught} of {ATTACKS} attacks, and {score.wrong} good {score.wrong === 1 ? 'email' : 'emails'} by mistake. That’s {score.right}% right, and your team asks for {now.bar}%, so {live ? (now.ruled === 'accepted' ? 'you accepted it yourself.' : 'it went live by itself.') : now.ruled === 'rejected' ? 'you rejected it.' : 'it’s waiting for a person.'}
        </p>
        <p className={serif} style={{ marginTop: 'auto' }}>A fix that took an engineer days or weeks now takes under 2 hours.</p>
      </section>
      <section className={styles.sheet}>
        <h2 className={serif}>Visual query builder</h2>
        <p className={serif}>Asking a question used to mean learning a language. Now people build it. First queries took 1 day, not 21.</p>
        <pre style={{ margin: '0.2in 0 0', fontFamily: 'var(--font-mono)', fontSize: '8.5pt', lineHeight: 1.7 }}>
          {['FIND DataStore', now.production && 'WITH tag.pltfm_env = “production”', now.reach && '  THAT ALLOWS AccessPolicy', now.reach && '    THAT ASSIGNED AccessRole'].filter(Boolean).join('\n')}
        </pre>
        <h2 className={serif} style={{ marginTop: 'auto' }}>Bot defense product</h2>
        <p className={serif}>
          When a visitor makes more than {now.limit} requests a minute, {now.block ? 'block' : 'flag'} them. I extended the platform to do it instead of starting over.
        </p>
        <div style={{ position: 'relative', marginTop: '0.25in' }}>
          <Figure id="limit" />
          <div style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: '0.75pt', background: '#6d4a30' }} />
        </div>
      </section>
      <section className={styles.sheet}>
        <h2 className={serif}>Design Studio</h2>
        <p className={serif}>An open-source studio for prototyping. This is a {makes[now.make]}, drawn from your own design system with {now.corner} px corners.</p>
        <div style={{ margin: '0.34in 0' }}>
          <Figure id="parts" />
        </div>
        <p className={serif}>At Sublime, about a dozen people have made hundreds of prototypes in it.</p>
        <p className={styles.small} style={{ marginTop: 'auto' }}>itspatmorgan.com/design-studio</p>
      </section>
      <section className={styles.sheet}>
        <h2 className={serif}>Rua dos Azulejos</h2>
        <p className={serif}>A street in Lisbon that keeps the city’s time. At {clock(hour)}, {sky}.</p>
        <div style={{ margin: '0.34in -0.6in 0', height: '3.3in', backgroundImage: `url("${lit}")`, backgroundSize: 'auto 100%', backgroundPosition: '34% 0' }} />
        <div style={{ margin: '0 -0.6in', height: '1.375in', backgroundImage: `url("${tiles[now.tile].src}")`, backgroundSize: '0.6875in 0.6875in' }} />
        <p className={styles.small} style={{ marginTop: '0.16in' }}>Tiles from {tiles[now.tile].year}</p>
      </section>
      <section className={styles.sheet}>
        <h2 className={serif}>Unknown Arts</h2>
        <p className={serif}>My newsletter on design, craft and AI, for 7,700+ readers.</p>
        <ul className={serif} style={{ margin: '0.3in 0' }}>
          {featured.map(e => (
            <li key={e.slug} style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '0.2in', padding: '0.085in 0', borderTop: '0.5pt solid #d8d0c5', fontSize: '11pt' }}>
              <span>{e.title}</span>
              <span className={styles.small} style={{ whiteSpace: 'nowrap' }}>{e.date}</span>
            </li>
          ))}
        </ul>
        <p className={styles.small} style={{ marginTop: 'auto' }}>itspatmorgan.com<br />pm@itspatmorgan.com</p>
      </section>
    </div>
  );
}

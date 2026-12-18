/** @studio-id vy0xnczyp64qr5fw */
import { useCallback, useState, type ReactNode } from 'react';
import { PatternArt } from '@/systems/website/components/pattern-engine';
import { PrintPhoto } from '@/systems/website/components/print-photo';
import { Logo } from '@/systems/website/components/logo';
import { social } from '@/systems/website/components/site-shell';
import { about, closing, CurrentWork, epigraph, essays, features, hero, inlineLink, newsletter, roles, studioUrl } from './_components/content';
import { GatherMark, Highlight, IntroMark } from './_components/marks';
import { ThemeToggle, UAMark, useLocalTime } from './_components/chrome';
import { StackedWork } from './_components/work';
import artPath from './assets/art/path.webp';
import artUnknownArts from './assets/art/unknown-arts.webp';
import artConversations from './assets/art/conversations.webp';
import artClosing from './assets/art/closing.webp';
import airport from './assets/about/personal-airport.jpg';
import dinner from './assets/about/personal-dinner.jpg';
import hollywood from './assets/about/personal-hollywood.jpg';
import styles from './_components/wow.module.css';

// The homepage as one story, read top to bottom like a presentation: who Patrick is, the work (stacked cards of live
// demos that move as you scroll), the path that led here, Unknown Arts and the myth it's named for, conversations
// he's been part of, and a closing line. The braille P opens the page and becomes the logo, then returns only as a
// small mark at the end; gold pixel underlines point out key lines along the way. Chapter art lives in assets/art/,
// so new collages can replace it file for file (see art-brief.md).

const W = 'mx-auto w-full max-w-[1136px] px-6 sm:px-8 lg:px-14';
const serif = `${styles.newsreader} ${styles.balance}`;

function Top({ landed }: { landed: boolean }) {
  const time = useLocalTime();
  return (
    <>
      <div className="border-b border-foreground/10">
        <div className={`${W} flex items-center justify-between gap-4 py-2 font-mono text-xs text-muted-foreground`}>
          <a href={studioUrl} target="_blank" rel="noopener" className="inline-flex items-center gap-2 transition-colors hover:text-foreground">
            <span className={`size-1.5 rounded-[1px] bg-accent ${styles.pulse}`} aria-hidden="true" />
            <span>
              Playground<span className="hidden sm:inline">: experiments in progress, live in Studio</span> ↗
            </span>
          </a>
          <span className="tabular-nums whitespace-nowrap">Los Angeles · {time || '—'}</span>
        </div>
      </div>
      <header className={`${W} flex items-center justify-between py-5`}>
        <a href="https://itspatmorgan.com" className="flex items-center gap-2.5 text-sm font-medium">
          <span data-mark="logo" className="relative size-7">
            <Logo className={`size-7 transition-opacity duration-300 ${landed ? 'opacity-100' : 'opacity-0'}`} />
          </span>
          <span className="hidden sm:inline">Patrick Morgan</span>
        </a>
        <nav aria-label="Main" className="flex items-center gap-4 text-sm text-muted-foreground sm:gap-6">
          <a href="https://itspatmorgan.com/work" className="transition-colors hover:text-foreground">Work</a>
          <a href="https://itspatmorgan.com/writing" className="transition-colors hover:text-foreground">Writing</a>
          <a href="https://itspatmorgan.com/about" className="transition-colors hover:text-foreground">About</a>
          <ThemeToggle />
        </nav>
      </header>
    </>
  );
}

/** A chapter's opening: a roman numeral and a title, in the serif. */
function Chapter({ n, title, children }: { n: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-10 grid gap-4 sm:mb-14 md:grid-cols-[120px_1fr]">
      <p className={`${styles.newsreader} text-lg text-muted-foreground italic`}>{n}</p>
      <div>
        <h2 className={`${serif} text-[2.2rem] leading-[1.05] tracking-[-0.02em] sm:text-[3rem]`}>{title}</h2>
        {children && <div className="mt-5 max-w-[40rem] text-[1.0625rem] leading-relaxed text-muted-foreground">{children}</div>}
      </div>
    </div>
  );
}

function Opening() {
  return (
    <section className={`${W} relative grid items-end gap-10 pt-16 pb-24 sm:pt-24 md:grid-cols-[1fr_200px] md:pb-32`}>
      <div>
        <h1 className={`${serif} text-[3.1rem] leading-[0.98] font-[340] tracking-[-0.025em] sm:text-[4.5rem] lg:text-[5.4rem]`}>
          {hero.headlineLead} <em className="font-[300]">{hero.headlineTail}</em>
        </h1>
        <p className="mt-8 max-w-[36rem] text-[1.125rem] leading-relaxed text-foreground/80">{hero.intro}</p>
        <p className="mt-4 max-w-[36rem] text-[1.125rem] leading-relaxed text-muted-foreground">
          <CurrentWork />
        </p>
      </div>
      {/* Where the mark gathers as the page opens, before it becomes the logo. Nothing stays here. */}
      <div data-mark="intro" className="hidden aspect-[12/19] w-[120px] justify-self-end md:block" aria-hidden="true" />
    </section>
  );
}

function Essay({ essay }: { essay: (typeof essays)[keyof typeof essays] }) {
  const [on, setOn] = useState(false);
  return (
    <a href={essay.url} target="_blank" rel="noopener" className="group block" onPointerEnter={() => setOn(true)} onPointerLeave={() => setOn(false)} onFocus={() => setOn(true)} onBlur={() => setOn(false)}>
      {/* The essay's own art from the Pattern Engine: still at rest, moving while you're on it. */}
      <div className="relative aspect-[1200/630] overflow-hidden rounded-lg border border-foreground/10 bg-card">
        <PatternArt visual={essay.visual} motion={on} />
      </div>
      <p className={`${serif} mt-4 text-[1.35rem] leading-[1.15] tracking-[-0.01em]`}>{essay.title}</p>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{essay.description}</p>
    </a>
  );
}

const photos = [
  { src: dinner, alt: 'Patrick smiling at an outdoor dinner.', tilt: 'rotate-[-1.5deg]', offset: '' },
  { src: hollywood, alt: 'Patrick near the Hollywood sign.', tilt: 'rotate-[1deg]', offset: 'mt-6 sm:mt-10' },
  { src: airport, alt: 'Patrick in an airport while traveling.', tilt: 'rotate-[-1deg]', offset: 'mt-2 sm:mt-4' },
];

export default function Home() {
  const [landed, setLanded] = useState(false);
  const onLanded = useCallback(() => setLanded(true), []);
  const [ua1, ua2] = about.daedalus.split('looking for paths');

  return (
    <div className="relative min-h-screen bg-background text-foreground">
      {!landed && <IntroMark onLanded={onLanded} />}
      <Top landed={landed} />

      <main>
        <Opening />

        {/* I. The work */}
        <section className={`${W} pb-32`} aria-labelledby="ch-work">
          <div id="ch-work">
            <Chapter n="I." title="The work">
              Four projects, each shown with the product itself. <Highlight>Scroll, and each one plays.</Highlight>
            </Chapter>
          </div>
          <StackedWork />
        </section>

        {/* II. The path */}
        <section className={`${W} pb-32`} aria-labelledby="ch-path">
          <div id="ch-path">
            <Chapter n="II." title="A pathless path">
              <p>{about.lead}</p>
              <p className="mt-4">{about.turns}</p>
            </Chapter>
          </div>
          <div className="mx-auto mb-16 grid max-w-[880px] grid-cols-3 items-start gap-3 sm:gap-6">
            {photos.map(photo => (
              <PrintPhoto key={photo.alt} src={photo.src} alt={photo.alt} tilt={photo.tilt} className={photo.offset} />
            ))}
          </div>
          <div className="grid gap-12 md:grid-cols-[1fr_1.1fr]">
            <div className="md:sticky md:top-16 md:self-start">
              <blockquote className={`${serif} text-[1.9rem] leading-[1.15] tracking-[-0.015em] sm:text-[2.3rem]`}>
                {about.rooms.split('following the energy')[0]}
                <Highlight>following the energy{about.rooms.split('following the energy')[1]}</Highlight>
              </blockquote>
              <img src={artPath} alt="A collage: Patrick, smiling, framed among gold leaf, black slabs and a mountain print." width={1232} height={928} className="mt-10 w-full rounded-lg" />
            </div>
            <ol className="divide-y divide-foreground/10 border-y border-foreground/10">
              {roles.map(r => (
                <li key={r.company} className="grid grid-cols-[88px_1fr] gap-4 py-6">
                  <span className="pt-1 font-mono text-xs text-muted-foreground tabular-nums">{r.years}</span>
                  <div>
                    <p className="text-base font-medium">{r.company}</p>
                    <p className="text-sm text-muted-foreground">{r.role}</p>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{r.line}</p>
                  </div>
                </li>
              ))}
              <li className="py-6">
                <a href={essays.pathless.url} target="_blank" rel="noopener" className={`${inlineLink} text-sm`}>
                  The longer version: {essays.pathless.title}
                </a>
              </li>
            </ol>
          </div>
        </section>

        {/* III. Unknown Arts */}
        <section className="pb-32" aria-labelledby="ch-ua">
          <div className={W} id="ch-ua">
            <Chapter n="III." title="Unknown Arts" />
          </div>
          {/* The epigraph the newsletter is named for, set over its collage. */}
          <figure className="relative mx-auto max-w-[1280px] overflow-hidden sm:rounded-2xl">
            <img src={artUnknownArts} alt="" width={1232} height={928} className="h-[min(80vh,720px)] w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
            <blockquote className="absolute inset-x-0 bottom-0 p-6 text-[#f4efe4] sm:p-12">
              <p className={`${serif} max-w-[22ch] text-[2.2rem] leading-[1.05] italic sm:text-[3.6rem]`} lang="la">
                {epigraph.latin}
              </p>
              <p className={`${styles.newsreader} mt-4 text-lg text-[#f4efe4]/85 sm:text-xl`}>{epigraph.english}</p>
              <figcaption className="mt-3 font-mono text-xs text-[#f4efe4]/60">{epigraph.source}</figcaption>
            </blockquote>
          </figure>
          <div className={`${W} mt-14 grid gap-12 md:grid-cols-[1fr_1.4fr]`}>
            <div>
              <div className="flex items-center gap-3">
                <UAMark />
                <p className={`${styles.newsreader} ${styles.wordmark} text-[1.9rem] leading-none`}>{newsletter.name}</p>
              </div>
              <p className="mt-6 text-[1.0625rem] leading-relaxed text-muted-foreground">
                {ua1}
                <Highlight>looking for paths{ua2}</Highlight>
              </p>
              <p className="mt-6 font-mono text-xs text-muted-foreground">{newsletter.stats}</p>
              <a href={social.newsletter} target="_blank" rel="noopener noreferrer" className={`${inlineLink} mt-4 inline-block text-sm`}>
                Read Unknown Arts ↗
              </a>
            </div>
            <div className="grid gap-8 sm:grid-cols-2">
              <Essay essay={essays.nextChapter} />
              <Essay essay={essays.principles} />
            </div>
          </div>
        </section>

        {/* IV. Conversations */}
        <section className={`${W} pb-32`} aria-labelledby="ch-talk">
          <div id="ch-talk">
            <Chapter n="IV." title="In conversation" />
          </div>
          <div className="grid gap-6 md:grid-cols-[1.2fr_1fr]">
            <img src={artConversations} alt="" width={1232} height={928} className="w-full rounded-xl object-cover md:h-full" />
            <ul className="flex flex-col gap-5">
              {features.map(f => (
                <li key={f.title}>
                  <a href={f.href} target="_blank" rel="noopener noreferrer" className="group grid grid-cols-[140px_1fr] items-center gap-4">
                    <img src={f.image} alt={f.alt} className="aspect-video w-full rounded-md border border-foreground/10 object-cover" loading="lazy" />
                    <span>
                      <span className={`${styles.newsreader} block text-[1.3rem] leading-tight`}>{f.title}</span>
                      <span className="mt-1 block text-sm text-muted-foreground">{f.sub}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <footer className={`${W} pb-16`}>
        <div className="relative overflow-hidden rounded-2xl">
          <img src={artClosing} alt="" width={1232} height={928} className="h-[420px] w-full object-cover sm:h-[520px]" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/25 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-end p-6 text-[#f4efe4] sm:p-12">
            <p className={`${serif} max-w-[16ch] text-[2.4rem] leading-[1.04] tracking-[-0.02em] sm:text-[3.4rem]`}>{closing}</p>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#f4efe4]/80">
              <a href="mailto:pm@itspatmorgan.com" className="hover:text-[#f4efe4]">Email</a>
              <a href={social.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-[#f4efe4]">LinkedIn</a>
              <a href={social.x} target="_blank" rel="noopener noreferrer" className="hover:text-[#f4efe4]">X</a>
              <a href={studioUrl} target="_blank" rel="noopener" className="hover:text-[#f4efe4]">Playground ↗</a>
            </div>
          </div>
        </div>
        <div className="mt-8 flex items-center justify-between text-xs text-muted-foreground">
          <span>© {new Date().getFullYear()} Patrick Morgan</span>
          <GatherMark className="h-10 w-[26px]" />
        </div>
      </footer>
    </div>
  );
}

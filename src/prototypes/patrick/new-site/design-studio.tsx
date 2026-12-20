/** @studio-id 01w99kx8sxvhv9ca */
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from '@module/prototypes';
import { button } from '@/systems/paper/components/button';
import { Slide } from '@/systems/paper/components/case-study';
import { agentHarnesses, StudioAsk, StudioDocs, StudioHero, StudioRange, StudioShare, StudioSystems } from '@/systems/paper/components/design-studio';
import { Cast } from '@/systems/paper/components/hatch';
import { MediaCard } from '@/systems/paper/components/media-card';
import { Opens } from '@/systems/paper/components/opens';
import { wide } from '@/systems/paper/components/section';
import { Signature } from '@/systems/paper/components/signature';
import { social } from '@/systems/paper/components/site-shell';
import { link, nameLink, Out, serif, statement } from '@/systems/paper/components/type';
import { Versions } from '@/systems/paper/components/versions';
import { ArrowRight01Icon, Copy01Icon, GithubIcon, HugeiconsIcon, StarIcon } from '@/systems/paper/libraries/icons';
import { agentGuide } from './_data/agent-guide';
import { agentText, communityTools, installationPrompt, liveDemo, publishingGuide, publishingPrompt, setupGuide } from './_data/design-studio';
import { features, REPOSITORY, VERSIONS } from './_data/site';
import { adeVersions } from './_data/visuals';
import { Site } from './_components/site';
import joe from './assets/photos/joe.avif';
import livingRoom from './assets/photos/living-room.jpg';

// Design Studio's own page, one to one with itspatmorgan.com/design-studio: the same sections in the same order, the same words, demos and
// layout, and its Human and Agent sides. One section is only here: Visuals, which his own studio has and the release doesn't yet. Only the style is Paper's, which is in the system's styles/design-studio.css.

/** A link that leaves, in a run of words. */
function Away({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className={`${link} inline-flex items-center gap-1`}>{children} <Out /></a>;
}

/** Copies text, and says so for a moment. */
function useCopy() {
  const [copied, setCopied] = useState(false);
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
      return true;
    } catch {
      return false;
    }
  };
  return { copied, copy };
}

/** The repository's stars, as GitHub writes them, or nothing if it doesn't answer. */
function useStars() {
  const [stars, setStars] = useState<string>();
  useEffect(() => {
    const stop = new AbortController();
    fetch(REPOSITORY.replace('https://github.com/', 'https://api.github.com/repos/'), { signal: stop.signal })
      .then(r => (r.ok ? r.json() : null))
      .then((r: { stargazers_count?: number } | null) => r?.stargazers_count !== undefined && setStars(new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(r.stargazers_count).toLowerCase()))
      .catch(() => {});
    return () => stop.abort();
  }, []);
  return stars;
}

type Mode = 'human' | 'agent';

function Head({ mode, onMode }: { mode: Mode; onMode: (m: Mode) => void }) {
  const stars = useStars();
  return (
    <div className="flex items-center justify-between gap-4 pt-8 md:pt-12">
      <p className="flex items-center gap-3 whitespace-nowrap" title="Public beta · Under active development">
        <svg viewBox="0 0 25.1 24" className="h-[18px] w-auto" fill="currentColor" aria-hidden="true">
          <path d="M8.914 0H0V24H8.914V0Z" />
          <path d="M11.314 0H13.029C16.211 0 19.264 1.264 21.514 3.515C23.764 5.765 25.029 8.817 25.029 12C25.029 15.183 23.764 18.235 21.514 20.485C19.264 22.736 16.211 24 13.029 24H11.314V0Z" />
        </svg>
        <span className={`${serif} text-[1.25rem] leading-none [text-box:trim-both_cap_alphabetic] max-sm:sr-only`}>Design Studio</span>
        <span className="border border-foreground/25 px-1.5 py-[5px] text-[12px] leading-none [text-box:trim-both_cap_alphabetic] text-muted-foreground">Beta</span>
      </p>
      <div className="flex items-center gap-4 text-[14px] sm:gap-6">
        <a href={REPOSITORY} target="_blank" rel="noopener noreferrer" aria-label={`View Design Studio on GitHub${stars ? `, ${stars} stars` : ''}`} className="inline-flex min-h-11 items-center gap-2 text-muted-foreground transition-colors hover:text-foreground">
          <HugeiconsIcon icon={GithubIcon} size={18} aria-hidden="true" />
          <span className="leading-none [text-box:trim-both_cap_alphabetic] max-sm:hidden">GitHub</span>
          {stars && <span className="inline-flex items-center gap-1 tabular-nums"><HugeiconsIcon icon={StarIcon} size={13} aria-hidden="true" /><span className="leading-none [text-box:trim-both_cap_alphabetic]">{stars}</span></span>}
        </a>
        <div role="group" aria-label="Reading mode" className="flex border border-foreground/25">
          {(['human', 'agent'] as const).map(m => (
            <button key={m} type="button" aria-pressed={mode === m} onClick={() => onMode(m)} className="px-3.5 py-2 leading-none text-muted-foreground capitalize transition-colors hover:text-foreground aria-pressed:bg-foreground aria-pressed:text-background dark:aria-pressed:bg-(--stock) dark:aria-pressed:text-(--on-stock)">{m}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Hero() {
  const { copied, copy } = useCopy();
  return (
    <header className="cs-slide cs-hero ds-hero" aria-labelledby="studio-title">
      <span className="lw-dots" aria-hidden="true" />
      <h1 id="studio-title">Design with intent.<br />Build with an agent.</h1>
      <p>An open-source prototype sandbox for designers and product managers who build with agents.</p>
      <div className="mt-12 flex flex-wrap items-center justify-center gap-x-7 gap-y-4 text-[15px]">
        <button type="button" onClick={async () => (await copy(installationPrompt)) || document.querySelector('#get-started')?.scrollIntoView()} className={button()}>
          <HugeiconsIcon icon={Copy01Icon} size={16} aria-hidden="true" />
          <span aria-live="polite">{copied ? 'Copied. Paste it into your agent' : 'Copy setup prompt'}</span>
        </button>
        <Away href={liveDemo}>Try the live demo</Away>
      </div>
      <p className="ds-works">
        Works with
        {agentHarnesses.map(h => (
          <span key={h.title} className="ds-harness"><span className="ds-logo" style={{ '--vendor-logo': `url("${h.logo}")` } as CSSProperties} aria-hidden="true" />{h.title}</span>
        ))}
      </p>
      <div className="ds-hero-studio"><StudioAsk /></div>
    </header>
  );
}

/** A prompt to take to your agent. A long address in it breaks at its slashes. */
function Prompt({ step, title, prompt, guide, guideLabel, tools, label }: { step: number; title: string; prompt: string; guide: string; guideLabel: string; tools: string; label: string }) {
  const words = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);
  const { copied, copy } = useCopy();
  useLayoutEffect(() => {
    const el = words.current;
    if (el) setLong(el.scrollHeight > el.clientHeight + 1);
  }, []);
  return (
    <li className="flex min-w-0 flex-col border border-foreground/20 p-5 md:p-7">
      <h3 className={`${serif} flex items-baseline gap-3 text-[1.5rem] leading-tight`}><span aria-hidden="true" className="text-muted-foreground italic tabular-nums">{step}</span>{title}</h3>
      <div className="mt-5 border-t border-foreground/20 pt-4">
        <p ref={words} className={`text-[14px] leading-relaxed [overflow-wrap:anywhere] text-muted-foreground ${open ? '' : 'line-clamp-3'}`}>
          {prompt.split(/(https:\/\/\S+?)(?=[.,]?(?:\s|$))/).map((part, i) => (i % 2 ? part.split(/(?<=\/)/).map((bit, j) => <Fragment key={`${i}-${j}`}>{j > 0 && <wbr />}{bit}</Fragment>) : part))}
        </p>
        {long && <button type="button" aria-expanded={open} onClick={() => setOpen(o => !o)} className={`${link} mt-2 text-[14px]`}>{open ? 'Show less' : 'Show full prompt'}</button>}
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-[15px]">
        <button type="button" aria-label={label} onClick={() => copy(prompt)} className={button()}><span aria-live="polite">{copied ? 'Copied' : 'Copy prompt'}</span></button>
        <Away href={guide}>{guideLabel}</Away>
      </div>
      <p className="mt-auto pt-6 text-[14px] text-muted-foreground">{tools}</p>
    </li>
  );
}

function Human() {
  return (
    <div id="studio-human" className="cs-page sc ds-landing">
      <Hero />
      <Slide id="browse-title" title="One workspace for you and your agent" line="Context, flows, screens and canvases sit side by side. Your agent builds them, and you refine them in the same place."><StudioHero /></Slide>
      <section className="cs-slide" aria-label="Who uses Design Studio">
        <figure>
          <blockquote className={`${statement} mx-auto max-w-[22ch] text-[2rem] leading-[1.1] md:text-[3.5rem]`}>“We have essentially replaced Figma with this at Sublime.”</blockquote>
          <figcaption className="mt-8 flex items-center justify-center gap-3 text-left text-[15px] leading-snug">
            <img src={joe} alt="" width={44} height={44} loading="lazy" className="size-11 border border-foreground/20 object-cover" />
            <span><span className="block font-medium">Joe Salowitz</span><span className="text-muted-foreground">Product Designer at Sublime, <a href="https://x.com/JoeSalowitz/status/2114915923283120187" target="_blank" rel="noopener noreferrer" className={link}>on X</a></span></span>
          </figcaption>
        </figure>
        <Link to="case-studies/design-studio" className={`${link} mt-8 inline-flex items-center gap-1.5 text-[15px]`}>How Sublime’s product team uses it <HugeiconsIcon icon={ArrowRight01Icon} size={14} aria-hidden="true" /></Link>
      </section>
      <Slide id="why-title" title="The flexibility of a one‑off, the truth of production" line="Design Studio builds with your product’s real components, so designs look true. It lives in its own repo, so you can explore freely."><StudioRange /></Slide>
      <Slide id="systems-title" title="Define a system, then build with it" line="A system holds your theme, components and rules. Keep one for each job, like Product and Marketing, both on your brand. Each prototype names the system it builds with."><div className="ds-square"><StudioSystems /></div></Slide>
      <Slide id="context-title" title="Keep the thinking with the work" line="Briefs, decisions and open questions sit beside the prototype as Markdown. Your team reads them on the page, and your agent edits the same files."><div className="ds-square"><StudioDocs /></div></Slide>
      <section className="cs-slide ds-share" aria-labelledby="share-title">
        <h2 id="share-title">Share a lasting link with your team</h2>
        <p>Your agent publishes the Studio to your host and gives you one link. Your team opens it in any browser, with nothing to install. <Away href={liveDemo}>See a published Studio</Away></p>
        <StudioShare />
      </section>
      <section className="cs-slide" aria-labelledby="tools-title">
        <h2 id="tools-title">A home for community-built design tools</h2>
        <p>Design Studio is a community project, built as a base for other people’s tools. Add a skill or library from the community, and your agent uses it in every prototype. A few that pair well:</p>
        <ul className="mx-auto mt-12 grid max-w-[560px] gap-x-9 gap-y-12 text-left lg:max-w-none lg:grid-cols-3">
          {communityTools.map(t => (
            <li key={t.name}>
              <a href={t.href} target="_blank" rel="noopener noreferrer" className="group block">
                <img src={t.image} alt="" loading="lazy" className="aspect-[1200/630] w-full border border-foreground/20 object-cover" />
                <span className={`${serif} mt-5 block text-[1.5rem] leading-[1.15]`}><span className={nameLink}>{t.name}</span> <Out size={18} className="align-baseline text-muted-foreground" /></span>
                <span className="mt-2 block text-[15px] text-muted-foreground">{t.by}</span>
                <span className="mt-3 block text-[16px] leading-relaxed text-pretty">{t.does}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
      <section className="cs-slide" aria-labelledby="visuals-title">
        <h2 id="visuals-title">In development: Visuals</h2>
        <p>A place for the pictures around a product, like case study art, launch posts and share cards. I’m using it in my own studio before it ships.</p>
        <div className="mx-auto mt-12 w-full max-w-[860px]"><Versions versions={adeVersions} opens={<Opens name="Visuals" label="See it in my studio" {...VERSIONS} />} /></div>
      </section>
      <section id="get-started" className="cs-slide" aria-labelledby="setup-title">
        <h2 id="setup-title">Get started with your agent</h2>
        <p>Two prompts: one runs the Studio on your computer, the other publishes a link your team can open.</p>
        <ol className="mx-auto mt-12 grid max-w-[560px] gap-5 text-left lg:max-w-none lg:grid-cols-2">
          <Prompt step={1} title="Install and run locally" prompt={installationPrompt} guide={setupGuide} guideLabel="Installation guide" tools="Agents like Claude Code, Codex, Grok Build and Google Antigravity" label="Copy Design Studio installation prompt" />
          <Prompt step={2} title="Publish and share" prompt={publishingPrompt} guide={publishingGuide} guideLabel="Publishing guide" tools="Hosts like Cloudflare, Vercel and Netlify" label="Copy Design Studio publishing prompt" />
        </ol>
        <p className="pt-6">Built something? <a href={`${REPOSITORY}/discussions`} target="_blank" rel="noopener noreferrer" className={link}>Share it with the community on GitHub</a>, or tag <a href={social.x} target="_blank" rel="noopener noreferrer" className={link}>@itspatmorgan</a> on X.</p>
      </section>
      <section className="cs-slide" aria-labelledby="learn-title">
        <h2 id="learn-title">Go deeper</h2>
        <p>An interview, a live lesson and an article on why Design Studio exists and how teams use it.</p>
        <ul className="mx-auto mt-12 grid max-w-[560px] gap-x-9 gap-y-12 text-left lg:max-w-none lg:grid-cols-3">{features.map(f => <li key={f.title}><MediaCard {...f} /></li>)}</ul>
      </section>
      <section className="ds-note" aria-labelledby="note-title">
        <h2 id="note-title" className={`${statement} text-[2rem] leading-[1.08] md:text-[3rem]`}>A note from the creator</h2>
        <div className="mt-10 grid items-start gap-x-20 gap-y-10 md:grid-cols-[minmax(0,1fr)_auto]">
          <Link to="about" aria-label="About Patrick Morgan" className="relative block size-[240px] md:order-2 md:mt-2 lg:size-[320px]">
            <Cast hatch="cross" />
            <span className="relative block size-full overflow-hidden border border-foreground/20"><img src={livingRoom} alt="Patrick Morgan" loading="lazy" className="size-full scale-[1.55] object-cover object-[43%_54%]" /></span>
          </Link>
          <div className={`${serif} max-w-[38rem] space-y-[1.1em] text-[1.25rem] leading-[1.5] text-pretty!`}>
            <p>Hello friend,</p>
            <p>Design Studio is something I’ve wanted to exist for years.</p>
            <p>Over a decade ago, I started my tech career as a front-end developer embedded on a product design team. Prototyping and design technology have been central to my work ever since. This year, coding agents finally made it possible to build the environment I’d imagined and make that way of working accessible to more teams.</p>
            <p>Design Studio carries years of thinking and experimentation, shaped by using early versions with my teammates at Sublime Security. Their support and our day-to-day product and marketing work helped make it what it is.</p>
            <p>I’m sharing Design Studio freely and openly to help bring more good design into the world. I hope the community will make it better together. <a href={REPOSITORY} target="_blank" rel="noopener noreferrer" className={link}>Explore the code on GitHub</a>, adapt it, or contribute.</p>
            <p>I’d love to see what you build, hear what gets in your way, and help you make Design Studio fit your team.</p>
            <div className="pt-3"><Signature /></div>
            <nav aria-label="More about Design Studio" className="pt-3 font-sans text-[15px]">
              <Away href="https://www.unknownarts.com/p/build-a-design-os">Read the Design Studio story</Away>
              <ul className="mt-4 flex flex-wrap gap-x-7 gap-y-3">
                <li><Away href={social.x}>X profile</Away></li>
                <li><Away href={social.newsletter}>Unknown Arts newsletter</Away></li>
                <li><Away href={REPOSITORY}>GitHub repo</Away></li>
              </ul>
            </nav>
          </div>
        </div>
      </section>
    </div>
  );
}

function Agent() {
  const { copied, copy } = useCopy();
  return (
    <section className="pt-16 md:pt-20">
      <h1 className={`${statement} text-[3rem] leading-[1.02] md:text-[4rem]`}>Design Studio</h1>
      <p className={`${serif} mt-4 text-[1.375rem] leading-tight italic`}>A project brief and setup guide for your coding agent.</p>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-[15px]">
        <button type="button" onClick={() => copy(agentGuide)} className={button()}><span aria-live="polite">{copied ? 'Copied' : 'Copy guide'}</span></button>
        <Away href={agentText}>Open plain text</Away>
      </div>
      <pre className="mt-10 border border-foreground/20 p-5 font-mono text-[13px] leading-relaxed break-words whitespace-pre-wrap md:p-9"><code>{agentGuide}</code></pre>
    </section>
  );
}

export default function DesignStudio() {
  const [mode, setMode] = useState<Mode>('human');
  return (
    <Site in="design-studio">
      <div className={wide}>
        <div className="studio-page">
          <Head mode={mode} onMode={setMode} />
          {mode === 'human' ? <Human /> : <Agent />}
        </div>
      </div>
    </Site>
  );
}

/** @studio-id 01w99kx8sxvhv9ca */
import { Fragment, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from '@module/prototypes';
import { button, choice, outlined } from '@/systems/uads/components/button';
import { agentHarnesses, Fidelity, Ground, OneLink, StudioAsk, Systems, Thinking } from '@/systems/uads/components/design-studio';
import { Films } from '@/systems/uads/components/film';
import { Cast } from '@/systems/uads/components/hatch';
import { Opens } from '@/systems/uads/components/opens';
import { Prose } from '@/systems/uads/components/prose';
import { COLUMNS, Item, Section, wide } from '@/systems/uads/components/section';
import { Signature } from '@/systems/uads/components/signature';
import { social } from '@/systems/uads/components/site-shell';
import { body, heading, link, listed, name, Out, rowLink, serif, small, statement } from '@/systems/uads/components/type';
import { Copy01Icon, GithubIcon, HugeiconsIcon, StarIcon } from '@/systems/uads/libraries/icons';
import { agentGuide } from './_data/agent-guide';
import { agentText, communityTools, DEMO, installationPrompt, publishingGuide, publishingPrompt, setupGuide } from './_data/design-studio';
import { places } from './_data/films';
import { features, MY_STUDIO, REPOSITORY } from './_data/site';
import { Site } from './_components/site';
import { useStars } from './_components/stars';
import site from './_components/site.module.css';
import joe from './assets/photos/joe.avif';
import livingRoom from './assets/photos/living-room.jpg';

// Design Studio's own page. It's a product's page and not a part of his story, so it asks for one thing: take the prompt to your agent, or
// try it first. It reads in the order someone decides: what it is, why it's needed, how the work goes in it, what's been made with it, what
// you can change, and how to begin. It's set as the rest of the site is, since it's an Unknown Arts project too: words on the left, title
// blocks, and drawings on dotted paper. It has its own opening, the one band that crosses the whole sheet, and no part of Ovid's story.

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

type Mode = 'human' | 'agent';

function Head({ mode, onMode }: { mode: Mode; onMode: (m: Mode) => void }) {
  const stars = useStars();
  return (
    <div className="flex items-center justify-between gap-3 pt-8 sm:gap-4 md:pt-12">
      <p className="flex items-center gap-3 whitespace-nowrap" title="Public beta · Under active development">
        <svg viewBox="0 0 25.1 24" className="h-[18px] w-auto" fill="currentColor" aria-hidden="true">
          <path d="M8.914 0H0V24H8.914V0Z" />
          <path d="M11.314 0H13.029C16.211 0 19.264 1.264 21.514 3.515C23.764 5.765 25.029 8.817 25.029 12C25.029 15.183 23.764 18.235 21.514 20.485C19.264 22.736 16.211 24 13.029 24H11.314V0Z" />
        </svg>
        <span className={`${serif} text-[1.25rem] leading-none [text-box:trim-both_cap_alphabetic] max-sm:sr-only`}>Design Studio</span>
        <span className="border border-(--line) px-1.5 py-[5px] text-[12px] leading-none [text-box:trim-both_cap_alphabetic] text-muted-foreground">Beta</span>
      </p>
      <div className="flex items-center gap-3 text-[14px] sm:gap-6">
        <a href={REPOSITORY} target="_blank" rel="noopener noreferrer" aria-label={`View Design Studio on GitHub${stars ? `, ${stars} stars` : ''}`} className="inline-flex min-h-11 items-center gap-2 text-muted-foreground transition-colors hover:text-foreground">
          <HugeiconsIcon icon={GithubIcon} size={18} aria-hidden="true" />
          <span className="leading-none [text-box:trim-both_cap_alphabetic] max-sm:hidden">GitHub</span>
          {stars && <span className="inline-flex items-center gap-1 tabular-nums"><HugeiconsIcon icon={StarIcon} size={13} aria-hidden="true" /><span className="leading-none [text-box:trim-both_cap_alphabetic]">{stars}</span></span>}
        </a>
        <div role="group" aria-label="Reading mode" className="flex border border-(--line)">
          {(['human', 'agent'] as const).map(m => (
            <button key={m} type="button" aria-pressed={mode === m} onClick={() => onMode(m)} className={`${choice} px-3 capitalize sm:px-4 not-last:border-r`}>{m}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Hero() {
  const { copied, copy } = useCopy();
  return (
    <header aria-labelledby="studio-title" className={wide}>
      <h1 id="studio-title" className={`${statement} -ml-[0.04em] mt-12 text-[min(10.4vw,3.5rem)] leading-[1] md:mt-14 md:text-[clamp(4.25rem,8vw,6.5rem)]`}>Design with intent.<br />Build with an agent.</h1>
      <div className={`${COLUMNS} mt-7 items-end md:mt-9`}>
        <p className={`${serif} text-[1.25rem] leading-[1.4] text-muted-foreground md:col-span-7 md:text-[1.5rem]`}>An open-source prototype sandbox for designers and product managers who build with agents.</p>
        <div className="md:col-span-5 md:justify-self-end">
          <button type="button" onClick={async () => (await copy(installationPrompt)) || document.querySelector('#get-started')?.scrollIntoView()} className={button('large')}>
            <HugeiconsIcon icon={Copy01Icon} size={18} aria-hidden="true" />
            <span aria-live="polite">{copied ? 'Copied. Paste it into your agent' : 'Copy setup prompt'}</span>
          </button>
        </div>
      </div>
      <div className="mt-9 md:mt-12">
        <div className="cs-page sc ds-figures">
          <StudioAsk start={2} plain opens={<Opens name="Design Studio demo" label="Try the live demo" {...DEMO} />} />
        </div>
      </div>
      <p className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px] text-muted-foreground">
        Works with
        {agentHarnesses.map(h => (
          <span key={h.title} className="inline-flex items-center gap-1.5 text-foreground"><span className="ds-logo" style={{ '--vendor-logo': `url("${h.logo}")` } as CSSProperties} aria-hidden="true" />{h.title}</span>
        ))}
      </p>
    </header>
  );
}

/** What it's for, said once and drawn across the whole sheet. */
function Why() {
  return (
    <section aria-labelledby="why-title" className="mt-(--section)">
      <div className={`${wide} ${COLUMNS} items-end`}>
        <h2 id="why-title" className={`${heading} md:col-span-7`}>The flexibility of a one‑off, the truth of production</h2>
        <p className={`${body} md:col-span-4 md:col-start-9`}>Design Studio builds with your product’s real components, so designs look true. It lives in its own repo, so you can explore freely.</p>
      </div>
      <div className="mt-10 md:mt-16"><Ground /></div>
    </section>
  );
}

/** How the work goes, on one idea from its first question to a link. The same project is in all four. */
function How() {
  return (
    <Section part="how" title="From a question to a link" hatch="dots">
      <div className="cs-page sc ds-figures">
        <Item first name="Keep the thinking with the work" figure={<Thinking />}>
          Briefs, decisions and open questions sit beside the prototype as Markdown. Your team reads them on the page, and your agent edits the same files.
        </Item>
        <Item name="Sketch it, then make it real" figure={<Fidelity />}>
          Settle the layout in lo‑fi. Then ask for hi‑fi, and the same screen comes back in your product’s components.
        </Item>
        <Item name="Build with your own system" figure={<Systems />}>
          A system holds your theme, components and rules. Keep one for each job, like Product and Marketing, both on your brand. Each prototype names the one it builds with.
        </Item>
        <Item name="Share one lasting link" figure={<OneLink />}>
          Your agent publishes the Studio to your host and gives you one link. Your team opens it in any browser, with nothing to install.
        </Item>
      </div>
    </Section>
  );
}

/** Who works in it, and what's come of it. */
function InUse() {
  return (
    <Section part="in-use" title="In use" hatch="diagonal">
      <div className={`${wide} mt-(--under)`}>
        <figure className={`${COLUMNS} items-end`}>
          <blockquote className={`${heading} md:col-span-8`}>“We have essentially replaced Figma with this at Sublime.”</blockquote>
          <figcaption className="flex items-center gap-3 text-[15px] leading-snug md:col-span-4 md:justify-self-end">
            <img src={joe} alt="" width={44} height={44} loading="lazy" className="size-11 border border-(--line) object-cover" />
            <span><span className="block font-medium">Joe Salowitz</span><span className="text-muted-foreground">Product Designer at Sublime, <a href="https://x.com/JoeSalowitz/status/2114915923283120187" target="_blank" rel="noopener noreferrer" className={link}>on X</a></span></span>
          </figcaption>
        </figure>
        <p className="mt-8"><Link to="work#design-studio" className={`${outlined} w-fit`}>How Sublime’s product team uses it</Link></p>
        <div className="mt-(--item)">
          <Films places={places.slice(1, 2)} note="Rua dos Azulejos, being made in my own studio" opens={<Opens name="My studio" label="Open my studio" {...MY_STUDIO} />} />
        </div>
      </div>
    </Section>
  );
}

/** What's yours: the code, and whatever you add to it. */
function Yours() {
  return (
    <Section part="yours" title="Yours to change" hatch="grid">
      <Item
        first
        name="A home for community‑built design tools"
        action={<Away href={`${REPOSITORY}/discussions`}>Share what you build</Away>}
        figure={
          <ul>
            {communityTools.map(t => (
              <li key={t.name} className="border-t border-(--line) last:border-b">
                <a href={t.href} target="_blank" rel="noopener noreferrer" className="group grid gap-x-8 gap-y-1.5 py-6 lg:grid-cols-[13rem_minmax(0,1fr)_auto]">
                  <span>
                    <span className={`${listed} ${rowLink} block`}>{t.name}</span>
                    <span className={`${small} mt-1.5 block`}>{t.by}</span>
                  </span>
                  <span className={body}>{t.does}</span>
                  <Out size={16} className="mt-1 text-muted-foreground transition-colors group-hover:text-foreground max-lg:hidden" />
                </a>
              </li>
            ))}
          </ul>
        }
      >
        Design Studio is open source, in a folder you own. Add a skill or library from the community, and your agent uses it in every prototype. A few that pair well.
      </Item>
    </Section>
  );
}

/** A prompt to take to your agent. A long address in it breaks at its slashes. */
function Prompt({ step, title, prompt, guide, guideLabel, tools, label, first }: { first?: boolean; step: number; title: string; prompt: string; guide: string; guideLabel: string; tools: string; label: string }) {
  const words = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);
  const { copied, copy } = useCopy();
  useLayoutEffect(() => {
    const el = words.current;
    if (el) setLong(el.scrollHeight > el.clientHeight + 1);
  }, []);
  return (
    <li className="flex min-w-0 flex-col border-(--line) p-6 not-last:border-b md:p-10 lg:not-last:border-r lg:not-last:border-b-0">
      <h3 className={`${name} flex items-baseline gap-3`}><span aria-hidden="true" className="text-muted-foreground italic tabular-nums">{step}</span>{title}</h3>
      <div className="mt-5">
        <p ref={words} className={`text-[15px] leading-relaxed [overflow-wrap:anywhere] text-muted-foreground ${open ? '' : 'line-clamp-4'}`}>
          {prompt.split(/(https:\/\/\S+?)(?=[.,]?(?:\s|$))/).map((part, i) => (i % 2 ? part.split(/(?<=\/)/).map((bit, j) => <Fragment key={`${i}-${j}`}>{j > 0 && <wbr />}{bit}</Fragment>) : part))}
        </p>
        {long && <button type="button" aria-expanded={open} onClick={() => setOpen(o => !o)} className={`${link} mt-2 text-[14px] max-sm:-mb-2 max-sm:py-2`}>{open ? 'Show less' : 'Show full prompt'}</button>}
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-[15px]">
        <button type="button" aria-label={label} onClick={() => copy(prompt)} className={first ? button() : `${outlined} h-11!`}><span aria-live="polite">{copied ? 'Copied' : 'Copy prompt'}</span></button>
        <Away href={guide}>{guideLabel}</Away>
      </div>
      <p className="mt-auto pt-6 text-[14px] text-muted-foreground">{tools}</p>
    </li>
  );
}

/** The two prompts, on one ruled sheet. */
function Start() {
  return (
    <div id="get-started" className="scroll-mt-14 md:scroll-mt-16">
      <Section part="get-started" title="Get started with your agent" hatch="dots">
        <div className={`${wide} mt-(--under)`}>
          <ol className="grid border border-(--line) lg:grid-cols-2">
            <Prompt first step={1} title="Install and run locally" prompt={installationPrompt} guide={setupGuide} guideLabel="Installation guide" tools="Agents like Claude Code, Codex, Grok Build and Google Antigravity" label="Copy Design Studio installation prompt" />
            <Prompt step={2} title="Publish and share" prompt={publishingPrompt} guide={publishingGuide} guideLabel="Publishing guide" tools="Hosts like Cloudflare, Vercel and Netlify" label="Copy Design Studio publishing prompt" />
          </ol>
        </div>
      </Section>
    </div>
  );
}

function Letter() {
  return (
    <Section part="note" title="A note from the creator" hatch="cross">
      <div className={`${wide} mt-(--under)`}>
        <div className="grid items-start gap-x-20 gap-y-10 md:grid-cols-[minmax(0,1fr)_auto]">
          <Link to="about" aria-label="About Patrick Morgan" className="relative block aspect-[4/3] w-full sm:size-[240px] md:order-2 md:mt-2 lg:size-[320px]">
            <Cast hatch="cross" />
            <span className="relative block size-full overflow-hidden border border-(--line)"><img src={livingRoom} alt="Patrick Morgan" loading="lazy" className="size-full scale-[1.55] object-cover object-[43%_54%]" /></span>
          </Link>
          <div className="max-w-(--prose)">
            <Prose>
            <p>Hello friend,</p>
            <p>Design Studio is something I’ve wanted to exist for years.</p>
            <p>Over a decade ago, I started my tech career as a front-end developer embedded on a product design team. Prototyping and design technology have been central to my work ever since. This year, coding agents finally made it possible to build the environment I’d imagined and make that way of working accessible to more teams.</p>
            <p>Design Studio carries years of thinking and experimentation, shaped by using early versions with my teammates at Sublime Security. Their support and our day-to-day product and marketing work helped make it what it is.</p>
            <p>I’m sharing Design Studio freely and openly to help bring more good design into the world. I hope the community will make it better together. <a href={REPOSITORY} target="_blank" rel="noopener noreferrer">Explore the code on GitHub</a>, adapt it, or contribute.</p>
            <p>I’d love to see what you build, hear what gets in your way, and help you make Design Studio fit your team.</p>
            <div className="pt-3"><Signature /></div>
            </Prose>
            <nav aria-label="More about Design Studio" className="mt-9 text-[15px]">
              <Away href="https://www.unknownarts.com/p/build-a-design-os">Read the Design Studio story</Away>
              <ul className="mt-4 flex flex-wrap gap-x-7 gap-y-3 max-sm:flex-col">
                <li><Away href={social.x}>X profile</Away></li>
                <li><Away href={social.newsletter}>Unknown Arts newsletter</Away></li>
                <li><Away href={REPOSITORY}>GitHub repo</Away></li>
              </ul>
            </nav>
          </div>
        </div>
      </div>
      <Item
        name="Interviews and features"
        figure={
          <ul>
            {features.map(f => (
              <li key={f.href} className="border-t border-(--line) last:border-b">
                <a href={f.href} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3 py-4">
                  <span className="flex flex-1 flex-wrap items-baseline justify-between gap-x-8 gap-y-1">
                    <span className={listed}><span className={rowLink}>{f.title}</span></span>
                    <span className={small}>{f.sub}</span>
                  </span>
                  <Out size={16} className="text-muted-foreground transition-colors group-hover:text-foreground" />
                </a>
              </li>
            ))}
          </ul>
        }
      >
        Why Design Studio exists, and how teams use it.
      </Item>
    </Section>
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
      <pre className="mt-10 border border-(--line) p-5 font-mono text-[13px] leading-relaxed break-words whitespace-pre-wrap md:p-9"><code>{agentGuide}</code></pre>
    </section>
  );
}

export default function DesignStudio() {
  const [mode, setMode] = useState<Mode>('human');
  return (
    <Site in="design-studio">
      <div className={site.beat}>
        <div className={mode === 'human' ? site.sheet : ''}>
          <div className={wide}><Head mode={mode} onMode={setMode} /></div>
          {mode === 'human' ? <Hero /> : <div className={wide}><Agent /></div>}
        </div>
        {mode === 'human' && (
          <>
            <Why />
            <How />
            <InUse />
            <Yours />
            <Start />
            <Letter />
          </>
        )}
      </div>
    </Site>
  );
}

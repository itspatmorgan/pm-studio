/** @studio-id 01w99kx8sxvhv9ca */
import { Fragment, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from '@module/prototypes';
import { button, outlined } from '@/systems/uads/components/button';
import { Close, Fidelity, Ground, OneLink, PatternGround, StudioAsk, Systems, Thinking, Weave } from '@/systems/uads/components/design-studio';
import { Films } from '@/systems/uads/components/film';
import { Cast } from '@/systems/uads/components/hatch';
import { Opens } from '@/systems/uads/components/opens';
import { PageTitle } from '@/systems/uads/components/page-title';
import { Prose } from '@/systems/uads/components/prose';
import { Item, wide } from '@/systems/uads/components/section';
import { Signature } from '@/systems/uads/components/signature';
import { social } from '@/systems/uads/components/site-shell';
import { heading, link, listed, name, Out, rowLink, serif, small } from '@/systems/uads/components/type';
import { Copy01Icon, GithubIcon, HugeiconsIcon, StarIcon } from '@/systems/uads/libraries/icons';
import { agentText, communityTools, DEMO, installationPrompt, publishingGuide, publishingPrompt, setupGuide } from './_data/design-studio';
import { places } from './_data/films';
import { features, MY_STUDIO, REPOSITORY } from './_data/site';
import { Site } from './_components/site';
import { useStars } from './_components/stars';
import joe from './assets/photos/joe.avif';
import livingRoom from './assets/photos/living-room.jpg';

// Design Studio's own page. It's a product's page and not a part of his story, so it asks for one thing: take the prompt to your agent, or
// try it first. It reads in the order someone decides: what it is, why it's needed, how the work goes in it, what's been made with it, what
// goes with it, and how to begin. It's an Unknown Arts project too, so it has the site's page title, type, buttons and drawings. A hairline
// that opens into a weave comes between the parts, lighter than the title blocks, which are for pages about him, and there's no part of Ovid's story. It has one
// large drawing, in the opening, made of the same thread as the weaves. Everywhere else the product is the most there is to look at. The people it's for
// are visual, so pictures carry it, and words are only there when a picture can't say it. What an agent reads is agent.txt, made from
// _data/agent-guide.ts.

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

/** A part of the page. A line across the paper opens each (`Weave`), with the same space over it as under it, and that space is always more than
 *  there is between the things inside. So what's between two lines is one thing: a heading, then what it shows, down one edge. */
function Part({ id, title, turns, children }: { id: string; title: ReactNode; /** How its divider is woven. */ turns: number; children: ReactNode }) {
  return (
    <section id={id} data-part={id} aria-labelledby={`${id}-title`} className="relative mt-(--section) scroll-mt-14 pt-(--section) md:scroll-mt-16">
      <Weave turns={turns} />
      <div className={wide}><h2 id={`${id}-title`} className={heading}>{title}</h2></div>
      <div className="mt-8 md:mt-12">{children}</div>
    </section>
  );
}

/** The repository, and how many have starred it. */
function GitHub() {
  const stars = useStars();
  return (
    <a href={REPOSITORY} target="_blank" rel="noopener noreferrer" aria-label={`View Design Studio on GitHub${stars ? `, ${stars} stars` : ''}`} className={`${outlined} h-11! text-[15px]!`}>
      <HugeiconsIcon icon={GithubIcon} size={18} aria-hidden="true" />
      <span className="max-sm:hidden">GitHub</span>
      {stars && <span className="inline-flex items-center gap-1.5 tabular-nums sm:border-l sm:border-(--line) sm:pl-2.5"><HugeiconsIcon icon={StarIcon} size={15} aria-hidden="true" />{stars}</span>}
    </a>
  );
}

function Hero() {
  const { copied, copy } = useCopy();
  return (
    <div className="ds-opening">
      <div className={wide}>
        <div className="lg:max-w-[62%]">
          <p className="flex items-center gap-3 pt-12 whitespace-nowrap md:pt-16" title="Public beta · Under active development">
            <svg viewBox="0 0 25.1 24" className="h-[18px] w-auto" fill="currentColor" aria-hidden="true">
              <path d="M8.914 0H0V24H8.914V0Z" />
              <path d="M11.314 0H13.029C16.211 0 19.264 1.264 21.514 3.515C23.764 5.765 25.029 8.817 25.029 12C25.029 15.183 23.764 18.235 21.514 20.485C19.264 22.736 16.211 24 13.029 24H11.314V0Z" />
            </svg>
            <span className={`${serif} text-[1.25rem] leading-none`}>Design Studio <span className="text-muted-foreground">Beta</span></span>
          </p>
          {/* The page title every page has, a little closer to what's around it: the product's own name is over it, and what to do comes next. */}
          <div style={{ '--section': '3rem', '--opening': '0px' } as CSSProperties}>
            {/* A shade smaller on a phone, so each sentence keeps to its line. */}
            <PageTitle title={<span className="max-md:text-[0.95em]">Design with intent.<br />Build with an agent.</span>}>
              An open-source prototype sandbox for designers and product managers who build with agents.
            </PageTitle>
          </div>
          <div className="mt-8 flex flex-wrap gap-3 md:mt-10">
            <button type="button" onClick={async () => (await copy(installationPrompt)) || document.querySelector('#get-started')?.scrollIntoView()} className={button()}>
              <HugeiconsIcon icon={Copy01Icon} size={16} aria-hidden="true" />
              <span aria-live="polite">{copied ? 'Copied. Paste it into your agent' : 'Copy setup prompt'}</span>
            </button>
            <GitHub />
          </div>
        </div>
        <PatternGround pattern="harmonograph" seed={522} settings={{ weight: 0.6, ink: 0.85 }} />
        <div className="lg:mt-20">
          <div className="cs-page sc ds-figures">
            <StudioAsk start={2} plain opens={<Opens name="Design Studio demo" label="Try the live demo" {...DEMO} />} />
          </div>
        </div>
      </div>
    </div>
  );
}

/** What it's for, said once and drawn. */
function Why() {
  return (
    <Part id="why" turns={2} title="The flexibility of a one‑off, the truth of production">
      <div className={wide}><Ground /></div>
    </Part>
  );
}

/** How the work goes, on one project from its brief to the link its team opens. The same project is in all four. */
function How() {
  return (
    <Part id="how" turns={3} title="From first brief to shared prototype">
      <div className="cs-page sc ds-figures">
        <Item first="page" name="Keep the thinking with the work" figure={<Thinking />}>
          Briefs and open questions are Markdown. Your team reads them on the page, and your agent edits the same files.
        </Item>
        <Item name="Sketch it, then make it real" figure={<Fidelity />}>
          Settle the layout in lo‑fi, then ask for the same screen in your product’s styles.
        </Item>
        <Item name="Build with your own system" figure={<Systems />}>
          Your theme, components and rules, for each job you design for.
        </Item>
        <Item name="Share one lasting link" figure={<OneLink />}>
          Your team opens it in any browser, with nothing to install.
        </Item>
      </div>
    </Part>
  );
}

/** Who works in it, and what's come of it. */
function InUse() {
  return (
    <Part id="in-use" turns={2.5} title="“We have essentially replaced Figma with this at Sublime.”">
      <div className={wide}>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
          <p className="flex items-center gap-3 text-[15px] leading-snug">
            <img src={joe} alt="" width={44} height={44} loading="lazy" className="size-11 border border-(--line) object-cover" />
            <span><span className="block font-medium">Joe Salowitz</span><span className="text-muted-foreground">Product Designer at Sublime, <a href="https://x.com/JoeSalowitz/status/2114915923283120187" target="_blank" rel="noopener noreferrer" className={link}>on X</a></span></span>
          </p>
          <Link to="work#design-studio" className={outlined}>How Sublime’s product team uses it</Link>
        </div>
        <div className="mt-12 md:mt-(--item)">
          <Films places={places.slice(1, 2)} note="Rua dos Azulejos, being made in my own studio" opens={<Opens name="My studio" label="Open my studio" {...MY_STUDIO} />} />
        </div>
      </div>
    </Part>
  );
}

type Piece = { title: string; sub: string; href: string; image: string; alt: string };

/** Work by other people, hung side by side on one ruled sheet. Their own artwork is what's shown, and all that's said is what it is and whose. */
function Wall({ title, pieces }: { title: string; pieces: Piece[] }) {
  return (
    <div className="not-first:mt-14 md:not-first:mt-(--item)">
      <h3 className={`${name} [text-box:trim-both_cap_alphabetic]`}>{title}</h3>
      <ul className="mt-6 grid gap-px border border-(--line) bg-(--line) bg-clip-padding md:mt-7 md:grid-cols-3">
        {pieces.map(p => (
          <li key={p.href} className="bg-background">
            <a href={p.href} target="_blank" rel="noopener noreferrer" className="group block h-full focus-visible:-outline-offset-2!">
              <span className="block aspect-video overflow-hidden border-b border-(--line)"><img src={p.image} alt={p.alt} loading="lazy" className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02] motion-reduce:transition-none" /></span>
              <span className="flex items-start justify-between gap-3 p-5">
                <span>
                  <span className={`${listed} ${rowLink} block`}>{p.title}</span>
                  <span className={`${small} mt-1 block`}>{p.sub}</span>
                </span>
                <Out size={16} className="mt-1 text-muted-foreground transition-colors group-hover:text-foreground" />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** What other people have made for it, and with him about it. */
function Community() {
  return (
    <Part id="community" turns={4} title="From the community">
      <div className={wide}>
        <Wall title="Design tools that pair well" pieces={communityTools} />
        <Wall title="Interviews and features" pieces={features} />
      </div>
    </Part>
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
      <Part id="get-started" turns={3.5} title="Get started with your agent">
        <div className={wide}>
          <ol className="grid border border-(--line) bg-background lg:grid-cols-2">
            <Prompt first step={1} title="Install and run locally" prompt={installationPrompt} guide={setupGuide} guideLabel="Installation guide" tools="Agents like Claude Code, Codex, Grok Build and Google Antigravity" label="Copy Design Studio installation prompt" />
            <Prompt step={2} title="Publish and share" prompt={publishingPrompt} guide={publishingGuide} guideLabel="Publishing guide" tools="Hosts like Cloudflare, Vercel and Netlify" label="Copy Design Studio publishing prompt" />
          </ol>
          <p className="mt-6 text-[15px]"><Away href={agentText}>The full guide, for your agent</Away></p>
        </div>
      </Part>
  );
}

function Letter() {
  return (
    <Part id="note" turns={3} title="A note from the creator">
      <div className={wide}>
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
            <p className="mt-9 flex flex-wrap gap-x-7 gap-y-3 text-[15px]">
              <Away href="https://www.unknownarts.com/p/build-a-design-os">Read the Design Studio story</Away>
              <Away href={social.newsletter}>Unknown Arts newsletter</Away>
            </p>
          </div>
        </div>
      </div>
    </Part>
  );
}

export default function DesignStudio() {
  return (
    <Site in="design-studio">
      <Hero />
      <Why />
      <How />
      <InUse />
      <Community />
      <Start />
      <Letter />
      <Close />
    </Site>
  );
}

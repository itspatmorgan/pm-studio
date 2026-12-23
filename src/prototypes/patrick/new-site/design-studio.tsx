/** @studio-id 01w99kx8sxvhv9ca */
import { Fragment, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from '@module/prototypes';
import { button, outlined } from '@/systems/uads/components/button';
import { Fidelity, Ground, OneLink, StudioAsk, Systems, Thinking } from '@/systems/uads/components/design-studio';
import { Films } from '@/systems/uads/components/film';
import { Cast } from '@/systems/uads/components/hatch';
import { Opens } from '@/systems/uads/components/opens';
import { PageTitle } from '@/systems/uads/components/page-title';
import { Prose } from '@/systems/uads/components/prose';
import { COLUMNS, Item, wide } from '@/systems/uads/components/section';
import { Signature } from '@/systems/uads/components/signature';
import { social } from '@/systems/uads/components/site-shell';
import { body, heading, link, listed, name, Out, rowLink, serif, small } from '@/systems/uads/components/type';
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
// you can change, and how to begin. It's an Unknown Arts project too, so it has the site's page title, type, buttons and drawings. It leaves
// out the title blocks and Ovid's story, which are for pages about him. What an agent reads is agent.txt, made from _data/agent-guide.ts.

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

/** With nothing drawn between the parts, there's a little more space there than on other pages. */
const APART = 'mt-[calc(var(--section)*1.35)]';

/** A part of the page: its heading, with a line beside it if it needs one, then what it shows. The site's title blocks cross the whole page,
 *  which suits a page that's a collection. This one is a single pitch, so its parts are only spaced. */
function Part({ id, title, line, children }: { id: string; title: string; line?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} data-part={id} aria-labelledby={`${id}-title`} className={`${APART} scroll-mt-14 md:scroll-mt-16`}>
      <div className={`${wide} ${COLUMNS} items-end`}>
        <h2 id={`${id}-title`} className={`${heading} md:col-span-7`}>{title}</h2>
        {line && <div className={`${body} md:col-span-4 md:col-start-9`}>{line}</div>}
      </div>
      <div className="mt-10 md:mt-16">{children}</div>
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
    <div className={wide}>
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
      <div className="mt-14 md:mt-20">
        <div className="cs-page sc ds-figures">
          <StudioAsk start={2} plain opens={<Opens name="Design Studio demo" label="Try the live demo" {...DEMO} />} />
        </div>
      </div>
    </div>
  );
}

/** What it's for, said once and drawn. */
function Why() {
  return (
    <Part id="why" title="The flexibility of a one‑off, the truth of production" line="Design Studio builds with your product’s real components, so designs look true. It lives in its own repo, so you can explore freely.">
      <div className={wide}><Ground /></div>
    </Part>
  );
}

/** How the work goes, on one idea from its first question to a link. The same project is in all four. */
function How() {
  return (
    <Part id="how" title="From a question to a link">
      <div className="cs-page sc ds-figures">
        <Item first="page" name="Keep the thinking with the work" figure={<Thinking />}>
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
    </Part>
  );
}

/** Who works in it, and what's come of it. */
function InUse() {
  return (
    <section data-part="in-use" aria-label="In use" className={`${wide} ${APART}`}>
      <div>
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
    </section>
  );
}

/** What others have made that goes with it. */
function Yours() {
  return (
    <Part
      id="yours"
      title="A home for community‑built design tools"
      line={<>Design Studio is open source, in a folder you own. Add a skill or library from the community, and your agent uses it in every prototype. <Away href={`${REPOSITORY}/discussions`}>Share what you build</Away></>}
    >
      <div className={wide}>
          <ul>
            {communityTools.map(t => (
              <li key={t.name} className="border-t border-(--line) last:border-b">
                <a href={t.href} target="_blank" rel="noopener noreferrer" className="group grid gap-x-8 gap-y-1.5 py-6 lg:grid-cols-[4fr_7fr_1fr]">
                  <span>
                    <span className={`${listed} ${rowLink} block`}>{t.name}</span>
                    <span className={`${small} mt-1.5 block`}>{t.by}</span>
                  </span>
                  <span className={body}>{t.does}</span>
                  <Out size={16} className="mt-1 justify-self-end text-muted-foreground transition-colors group-hover:text-foreground max-lg:hidden" />
                </a>
              </li>
            ))}
          </ul>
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
      <Part id="get-started" title="Get started with your agent" line={<Away href={agentText}>The guide your agent can read</Away>}>
        <div className={wide}>
          <ol className="grid border border-(--line) lg:grid-cols-2">
            <Prompt first step={1} title="Install and run locally" prompt={installationPrompt} guide={setupGuide} guideLabel="Installation guide" tools="Agents like Claude Code, Codex, Grok Build and Google Antigravity" label="Copy Design Studio installation prompt" />
            <Prompt step={2} title="Publish and share" prompt={publishingPrompt} guide={publishingGuide} guideLabel="Publishing guide" tools="Hosts like Cloudflare, Vercel and Netlify" label="Copy Design Studio publishing prompt" />
          </ol>
        </div>
      </Part>
  );
}

function Letter() {
  return (
    <Part id="note" title="A note from the creator">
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
      <Yours />
      <Start />
      <Letter />
    </Site>
  );
}

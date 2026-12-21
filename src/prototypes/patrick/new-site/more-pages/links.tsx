/** @studio-id jtcr8wjcv66rvnt9 */
import { Fragment, useRef, type ReactNode } from 'react';
import { Link } from '@module/prototypes';
import { EssayArt, useEssays } from '@/systems/uads/components/essay-timeline';
import { Mark } from '@/systems/uads/components/mark';
import { PrintedPortrait } from '@/systems/uads/components/portrait';
import { social } from '@/systems/uads/components/site-shell';
import { useDark } from '@/systems/uads/components/theme-hooks';
import { body, heading, listed, name, nameLink, Out, serif } from '@/systems/uads/components/type';
import { Product, WorkCard } from '@/systems/uads/components/work-card';
import { GithubIcon, HugeiconsIcon } from '@/systems/uads/libraries/icons';
import { caseStudies } from '../_data/case-studies';
import { features, REPOSITORY } from '../_data/site';
import { EssayLink } from '../_components/essay-link';
import { Site } from '../_components/site';
import studioMark from '../assets/design-studio.svg';
import launch from '../assets/launch-post.jpg';
import banner from '../assets/unknown-arts.webp';

// Where the LinkedIn and X bios point: the page a new visitor lands on. One narrow column, read on a phone, of what he'd have them see
// first, Design Studio leading. Each part is a few ruled rows, a picture of where each goes beside its name, as the Work page lists talks.

/** A row: a picture of where it goes, its name and one line. One that leaves the site opens beside it. */
function Row({ to, href, essay, picture, title, sub }: { to?: string; href?: string; essay?: string; picture: ReactNode; title: string; sub: string }) {
  const inner = (
    <>
      <span className="relative block aspect-video w-24 shrink-0 overflow-hidden border border-(--line) sm:w-36">{picture}</span>
      <span className="min-w-0">
        <span className={`${listed} block`}><span className={nameLink}>{title}</span></span>
        <span className={`${body} mt-1 block`}>{sub}</span>
      </span>
      {href && <Out size={18} className="ml-auto shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" />}
    </>
  );
  const row = 'group flex items-center gap-4 py-4 sm:gap-6';
  return (
    <li className="border-t border-(--line)">
      {to ? <Link to={to} className={row}>{inner}</Link>
        : essay ? <EssayLink slug={essay} className={row}>{inner}</EssayLink>
        : <a href={href} target="_blank" rel="noopener noreferrer" className={row}>{inner}</a>}
    </li>
  );
}

const Part = ({ title, children }: { title: string; children: ReactNode }) => (
  <section aria-label={title} className="mt-(--item)">
    <h2 className={name}>{title}</h2>
    <ul className="mt-4 border-b border-(--line)">{children}</ul>
  </section>
);

const Cover = ({ src }: { src: string }) => <img src={src} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />;
const Plain = ({ children }: { children: ReactNode }) => <span className="absolute inset-0 grid place-items-center bg-background">{children}</span>;

/** Two essays he'd have someone begin with. */
const ESSAYS = ['build-a-design-os', 'how-i-rebuilt-my-portfolio-with-claude-code'];
const [dive, maven] = features;

function Essays({ dark }: { dark: boolean }) {
  const essays = useEssays();
  return (
    <>
      {ESSAYS.map(slug => essays.find(e => e.slug === slug)).map(e => e && (
        <Row key={e.slug} essay={e.slug} title={e.title} sub={new Date(`${e.date}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })} picture={<EssayArt essay={e} dark={dark} className="absolute inset-0 size-full" />} />
      ))}
    </>
  );
}

export default function Links() {
  const root = useRef<HTMLDivElement>(null);
  const dark = useDark(root);
  return (
    <Site in="links">
      <div ref={root} className="mx-auto w-full max-w-[34rem] px-6 pt-(--section)">
        {/* A lockup: his name hangs from the portrait's top edge by its capitals, and the last line sits on its bottom edge. */}
        <header className="flex items-stretch gap-4 min-[24rem]:gap-5 sm:gap-7">
          <div className="w-24 shrink-0 min-[24rem]:w-28 sm:w-36"><PrintedPortrait alt="Patrick Morgan" className="aspect-square" /></div>
          <div className="flex min-w-0 flex-col justify-between gap-3">
            <h1 className={`${heading} whitespace-nowrap [text-box:trim-both_cap_alphabetic]`}>Patrick Morgan</h1>
            {/* The line under a page's name, in roman a shade lighter, as every page's title has it. */}
            <p className={`${serif} text-[1.0625rem] leading-[1.35] text-muted-foreground [text-box:trim-both_cap_alphabetic] sm:text-[1.25rem]`}>
              {['Designing at Sublime.', 'Writing Unknown Arts.', 'Building Design Studio.'].map((beat, i) => <Fragment key={beat}>{i > 0 && ' '}<span className="inline-block">{beat}</span></Fragment>)}
            </p>
          </div>
        </header>

        <section aria-label="Design Studio" className="mt-(--opening)">
          <Link to="design-studio" className="group block">
            <WorkCard of="design-studio" />
            <span className={`${name} mt-6 block`}><span className={nameLink}>Design Studio</span></span>
            <span className={`${body} mt-1 block`}>An open-source prototyping environment</span>
          </Link>
          <ul className="mt-8 border-b border-(--line)">
            <Row href={REPOSITORY} title="Source on GitHub" sub="itspatmorgan/design-studio" picture={<Plain><HugeiconsIcon icon={GithubIcon} size={30} aria-hidden="true" /></Plain>} />
            <Row to="case-studies/design-studio" title="Design Studio case study" sub="How I designed and built it" picture={<Product of="design-studio" />} />
          </ul>
        </section>

        <Part title="Writing">
          <Row href={social.newsletter} title="Unknown Arts" sub="My newsletter on design and AI, with 7,700+ readers" picture={<Cover src={banner} />} />
          <Essays dark={dark} />
        </Part>

        <Part title="Watch and listen">
          <Row href={dive.href} title={dive.title} sub={dive.sub} picture={<Cover src={dive.image} />} />
          <Row href="https://x.com/itspatmorgan/status/2114742504738443277" title="Design Studio open-source launch" sub="30k+ views on X and LinkedIn" picture={<Cover src={launch} />} />
          <Row href={maven.href} title={maven.title} sub={maven.sub} picture={<Cover src={maven.image} />} />
        </Part>

        <Part title="Work">
          {(['sublime-agents', 'query-language'] as const).map(slug => (
            <Row key={slug} to={`case-studies/${slug}`} title={caseStudies[slug].title} sub={caseStudies[slug].caseStudy.company.name} picture={<Product of={slug} />} />
          ))}
          <Row to="work" title="All work" sub="Case studies from 14+ years of work" picture={<Plain><Mark framed={false} className="size-9" /></Plain>} />
        </Part>

        <Part title="More">
          <Row href="https://studio.itspatmorgan.com" title="Studio" sub="My prototypes and experiments" picture={<Plain><img src={studioMark} alt="" className="size-9 dark:invert" /></Plain>} />
          <Row to="about" title="About" sub="I’ve never been easy to put in a box." picture={<PrintedPortrait alt="" className="absolute inset-0 size-full" />} />
        </Part>
      </div>
    </Site>
  );
}

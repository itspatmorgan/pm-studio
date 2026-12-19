import { Link } from '@module/prototypes';
import { serif } from '../book';
import { AboutPage } from '../stage/about';
import { GuidePage } from '../stage/guide';
import { WritingPage } from '../stage/scenes';
import { Block } from '../stage/hatch';
import { drawing } from '../stage/films';
import { Card, statement, way } from './home';
import { useCtl, wide } from './shell';

// The site's other pages. Each is one that worked on the staged table, set on the site instead.

export function About() {
  return <AboutPage c={useCtl()} />;
}

export function Writing() {
  const c = useCtl();
  return <WritingPage c={c} art={() => c.visit('patterns', 3, drawing(c.now.essay))} />;
}

export function Principles() {
  const c = useCtl();
  return <GuidePage still={c.still} phone={c.phone} />;
}

const cases = [
  { slug: 'sublime-agents', to: 'site/case-study', says: 'An AI agent that writes a fix for each missed email attack', name: 'AI agent for email security', at: 'Sublime Security, 2025 to now' },
  { slug: 'query-language', says: 'A way to ask a hard question without learning a language first', name: 'Visual query builder', at: 'JupiterOne, 2022' },
  { slug: 'design-studio', says: 'One place where a whole team can design and build together', name: 'Prototyping at Sublime', at: 'Sublime Security, 2026' },
  { slug: 'expansion', says: 'A new product, found in the pieces we already had', name: 'Bot defense product', at: 'Signal Sciences, 2019' },
];

export function Work() {
  return (
    <div className={`${wide} pt-12 lg:pt-20`}>
      <h1 className={`${statement} max-w-[14ch] text-[3.25rem] leading-[1.05] lg:text-[clamp(4.5rem,8vw,7.5rem)]`}>Hard products, made easy to use</h1>
      <div className="mt-14 lg:mt-20"><Block as="h2" hatch="diagonal" title="Work" side="2019 to now" /></div>
      <ul className="grid gap-x-16 gap-y-20 pt-14 lg:grid-cols-2 lg:gap-y-28 lg:pt-20">
        {cases.map(c => {
          const inside = (
            <>
              <Card slug={c.slug} />
              <h3 className={`${serif} mt-9 text-[1.75rem] leading-[1.08] tracking-[-0.015em] text-balance lg:text-[2.25rem]`}><span className={way}>{c.says}</span></h3>
              <p className="mt-4 text-[16px]">{c.name}</p>
              <p className="mt-1 text-[15px] text-muted-foreground">{c.at}</p>
            </>
          );
          return <li key={c.slug}>{c.to ? <Link to={c.to} className="group block">{inside}</Link> : <a href={`https://itspatmorgan.com/work/${c.slug}`} className="group block">{inside}</a>}</li>;
        })}
      </ul>
    </div>
  );
}

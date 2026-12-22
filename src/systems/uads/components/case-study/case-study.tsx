import type { ReactNode } from 'react';
import { body, listed, small } from '../type';
import styles from './case-study.module.css';

// A case study: the hero (company, title, subline, brief, and the product), then a point at a time, each with the product doing it.
// Its demos are the kit's, as the live site plays them, and only their setting is Paper's. `product` is the demo's own class.

type CaseStudyCopy = {
  company: { name: string; logo: string };
  subline: string;
  brief: { when: string; role: string; team: string; outcome: string };
};

function CaseStudyPage({ title, caseStudy, product, actions, hero, children }: { title: string; caseStudy: CaseStudyCopy; product?: string; actions?: ReactNode; hero?: ReactNode; children?: ReactNode }) {
  const { company, subline, brief } = caseStudy;
  const rows: [string, string][] = [
    ['When', brief.when],
    ['Role', brief.role],
    ['Team', brief.team],
    ['Outcome', brief.outcome],
  ];
  return (
    <div className={styles.study}>
    <article className={product ? `cs-page ${product}` : 'cs-page'}>
      <header className="cs-slide cs-hero">
        <p className="cs-company">
          <img src={company.logo} width={30} height={30} alt="" />
          {company.name}
        </p>
        <h1>{title}</h1>
        <p>{subline}</p>
        {actions}
        <dl className="cs-brief">
          {rows.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        {hero}
      </header>
      {children}
    </article>
    </div>
  );
}

type Point = { title: string; line?: string };

/** A case study at a glance, for a page that gathers them: its company, title and line, its brief and the product at work, as its
 *  page opens, then its points in order, each its headline and line, so the whole story reads without opening it. `more` is the
 *  way into the full page, under the line. */
function CaseStudyGlance({ id, title, caseStudy, product, hero, points, more, first = false }: { id: string; /** The first on its page, right under its title, which brings the space above it. */ first?: boolean; title: string; caseStudy: CaseStudyCopy; product?: string; hero: ReactNode; points: Point[]; more?: ReactNode }) {
  const { company, subline, brief } = caseStudy;
  const rows: [string, string][] = [
    ['When', brief.when],
    ['Role', brief.role],
    ['Team', brief.team],
    ['Outcome', brief.outcome],
  ];
  return (
    <div className={styles.study}>
      <article className={product ? `cs-page ${product}` : 'cs-page'} aria-labelledby={id}>
        <header className={`cs-slide ${styles.glance} ${first ? styles.first : ''}`}>
          <p className="cs-company">
            <img src={company.logo} width={30} height={30} alt="" />
            {company.name}
          </p>
          <h2 id={id}>{title}</h2>
          <p>
            {subline}
            {more}
          </p>
          <dl className="cs-brief">
            {rows.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          {hero}
        </header>
        <ol className={styles.points}>
          {points.map((p, i) => (
            <li key={p.title}>
              <span className={small}>{i + 1}</span>
              <h3 className={`${listed} mt-1`}>{p.title}</h3>
              {p.line && <p className={`${body} mt-2`}>{p.line}</p>}
            </li>
          ))}
        </ol>
      </article>
    </div>
  );
}

/** One point per slide: a headline, at most one line of copy, then the visual. */
function Slide({ id, title, line, children }: { id: string; title: string; line?: string; children?: ReactNode }) {
  return (
    <section className="cs-slide" aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      {line && <p>{line}</p>}
      {children}
    </section>
  );
}

/** One slide's props, from a case study's slide copy: <Slide {...slideCopy(slides, 'problem')}>. */
function slideCopy(slides: Record<string, { title: string; line?: string }>, id: string) {
  const words = slides[id];
  if (!words) throw new Error(`No slide "${id}" in this case study's copy`);
  return { id, ...words };
}

export { CaseStudyGlance, CaseStudyPage, Slide, slideCopy, type CaseStudyCopy };

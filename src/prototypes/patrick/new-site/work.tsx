/** @studio-id t8xta0xmfn90ds57 */
import { Link } from '@module/prototypes';
import { Passage } from '@/systems/uads/components/ovid';
import { PageTitle } from '@/systems/uads/components/page-title';
import { Item, wide } from '@/systems/uads/components/section';
import { social } from '@/systems/uads/components/site-shell';
import { body, listed, Out, rowLink, small } from '@/systems/uads/components/type';
import { WorkCard } from '@/systems/uads/components/work-card';
import { roles, type Role } from './_data/career';
import { caseStudies } from './_data/case-studies';
import { features, work } from './_data/site';
import { Site } from './_components/site';

// Work, set as Home sets things: each job with case studies is an item, named on the left with what it was, its case studies on the
// right. The jobs before them are one list, as Home lists its interviews, and so are the writing and talks. Two faces, as everywhere:
// Newsreader names things, Geist says what they are and when. The same career drawn to scale is on Home.

/** As what, and when, under a job's name. */
const when = (r: Role) => <>{r.role} · <span className="whitespace-nowrap">{r.dateRange}</span></>;

/** A job with its case studies: the cards, each named under it, the whole card the link. */
function Job({ role, first }: { role: Role; first?: boolean }) {
  const shown = (role.projects ?? []).flatMap(slug => work.filter(w => w.slug === slug));
  return (
    <Item
      first={first ? 'page' : false}
      name={role.company}
      action={<p className={small}>{when(role)}</p>}
      figure={
        <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2">
          {shown.map(w => (
            <li key={w.slug}>
              <Link to={w.to} className="group block">
                <WorkCard of={w.slug} />
                <span className={`${listed} ${rowLink} mt-5 block`}>{caseStudies[w.slug].title}</span>
              </Link>
            </li>
          ))}
        </ul>
      }
    >
      {role.summary}
    </Item>
  );
}

/** A row in one of the page's lists: a name, and what or when beside it. */
const row = 'flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-x-8';

const talks = [{ title: 'Unknown Arts newsletter', sub: '200+ essays · 7,700+ subscribers · 800k views', href: social.newsletter }, ...features];

export default function Work() {
  const shown = roles.filter(r => r.projects?.length);
  const before = roles.filter(r => !r.projects?.length);
  return (
    <Site in="work">
      <div className={wide}><PageTitle title="Work">14+ years moving between strategy, design, and code.</PageTitle></div>
      {/* Each job has its pictures, so they stand further apart than things in a part usually do. */}
      <div className="[--item:var(--apart)]">
        {shown.map((r, i) => <Job key={r.company} role={r} first={i === 0} />)}
        <Item
          name="Before that"
          figure={
            <ul className="border-b border-(--line)">
              {before.map(r => (
                <li key={r.company} className="border-t border-(--line) py-5">
                  <p className={row}><span className={listed}>{r.company}</span><span className={small}>{when(r)}</span></p>
                  <p className={`${body} mt-2 max-w-[62ch]`}>{r.summary}</p>
                </li>
              ))}
            </ul>
          }
        />
        <Item
          name="Writing and talks"
          figure={
            <ul>
              {talks.map(t => (
                <li key={t.href} className="border-t border-(--line) last:border-b">
                  <a href={t.href} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3 py-4">
                    <span className={`${row} flex-1`}>
                      <span className={`${listed} ${rowLink}`}>{t.title}</span>
                      <span className={small}>{t.sub}</span>
                    </span>
                    <Out size={16} className="text-muted-foreground transition-colors group-hover:text-foreground" />
                  </a>
                </li>
              ))}
            </ul>
          }
        />
      </div>
      <Passage of="compass" />
    </Site>
  );
}

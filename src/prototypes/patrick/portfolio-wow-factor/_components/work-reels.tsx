import { ProjectVisual } from '@/systems/website/components/project-card';
import { link } from './grid';
import { projects, type Project, type Step } from './reels';
import { Reel } from './reel';

/** A project's own card from the site's Work page, as its first step. */
const cover = ({ slug, cover: say }: Project): Step => ({
  say,
  ms: 5200,
  Scene: () => (
    <div className="texture-bg absolute inset-0 flex items-center">
      <div className="relative aspect-[16/9] w-full md:h-full md:aspect-auto">
        <ProjectVisual slug={slug} />
      </div>
    </div>
  ),
});

const told = projects.map(p => ({ ...p, steps: [cover(p), ...p.steps], href: `https://itspatmorgan.com/work/${p.slug}` }));

/** The work: one project after another down the page. */
export function WorkReels() {
  return told.map((p, i) => (
    <Reel key={p.slug} name={p.name} steps={p.steps} product={p.product} href={p.href} first={i === 0}>
      {p.title}.{' '}
      <a href={p.href} className={`${link} whitespace-nowrap`}>
        Case study →
      </a>
    </Reel>
  ));
}

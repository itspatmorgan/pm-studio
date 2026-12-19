import { useEffect, useRef } from 'react';
import { ProjectVisual } from '@/systems/website/components/project-card';
import { measure, serif } from './book';
import { nameLink, Plate } from './grid';

// The work: four projects, two by two. Each is one link: its name and company, a line on what came of it, and its own card
// from the site's Work page, which makes its point at a glance. The card plays once as it arrives and again when pointed at.

const SITE = 'https://itspatmorgan.com';

const projects = [
  { slug: 'sublime-agents', name: 'ADÉ', company: 'Sublime Security', says: 'An agent that answers a missed threat in under 2 hours, not days.' },
  { slug: 'design-studio', name: 'Design Studio', company: 'Sublime Security', says: 'Where about 12 people have made hundreds of prototypes.' },
  { slug: 'query-language', name: 'Query builder', company: 'JupiterOne', says: 'A first query used to take 21 days. With this, it took 1.' },
  { slug: 'expansion', name: 'Bot defense', company: 'Signal Sciences', says: 'A new product, made from the platform customers already had.' },
];

function Project({ slug, name, company, says }: (typeof projects)[number]) {
  const ref = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // The card plays when its holder is entered, so arriving counts as entering.
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dispatchEvent(new MouseEvent('mouseenter'));
        seen.disconnect();
      },
      { threshold: 0.7 },
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return (
    <a ref={ref} href={`${SITE}/work/${slug}`} data-project-card className="group block">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className={`${serif} text-[1.625rem] leading-[1.15] tracking-[-0.01em]`}>
          <span className={nameLink}>{name}</span>
        </h3>
        <span className="text-[14px] text-muted-foreground">{company}</span>
      </div>
      <p className="mt-2.5 mb-6 text-[15px] leading-relaxed text-pretty text-muted-foreground">{says}</p>
      <Plate>
        <div className="texture-bg relative aspect-[16/9] overflow-hidden">
          <ProjectVisual slug={slug} />
        </div>
      </Plate>
    </a>
  );
}

export function Work() {
  return (
    <div className={`${measure} mt-12 grid gap-x-16 gap-y-16 md:mt-20 md:grid-cols-2 md:gap-y-24`}>
      {projects.map(p => (
        <Project key={p.slug} {...p} />
      ))}
    </div>
  );
}

import { useEffect, useRef } from 'react';
import { ProjectVisual } from '@/systems/website/components/project-card';
import { measure, serif } from './book';
import { nameLink, Plate } from './grid';

// The work: four projects, two by two. Each is one link: a plain name for what it is, a line on what came of it and where, and its own card
// from the site's Work page, which makes its point at a glance. The card plays once as it arrives and again when pointed at.

const SITE = 'https://itspatmorgan.com';

export const projects = [
  { slug: 'sublime-agents', name: 'AI agent for email security', says: 'At Sublime, missed attacks now get a fix in under 2 hours, not days.' },
  { slug: 'design-studio', name: 'Prototyping at Sublime', says: 'About 12 people have made hundreds of prototypes in the tool I built.' },
  { slug: 'query-language', name: 'Visual query builder', says: 'At JupiterOne, new customers ran their first query in 1 day, not 21.' },
  { slug: 'expansion', name: 'Bot defense product', says: 'At Signal Sciences, I extended the platform instead of starting over.' },
];

function Project({ slug, name, says }: (typeof projects)[number]) {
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
      <h3 className={`${serif} text-[1.625rem] leading-[1.15] tracking-[-0.01em]`}>
        <span className={nameLink}>{name}</span>
      </h3>
      <p className="mt-2.5 mb-5 text-[15px] leading-relaxed text-pretty text-muted-foreground">{says}</p>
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

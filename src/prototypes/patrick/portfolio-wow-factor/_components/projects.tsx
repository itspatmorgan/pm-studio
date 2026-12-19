import { useEffect, useRef } from 'react';
import { ProjectVisual } from '@/systems/website/components/project-card';
import { measure, serif } from './book';
import { Go, Item, Plate } from './grid';

// The work: one picture a project, and one line on what came of it. Each picture is the project's own card from the site's
// Work page, which makes its point at a glance. It plays through once as it arrives and again when pointed at.

const SITE = 'https://itspatmorgan.com';

function Picture({ slug }: { slug: string }) {
  const ref = useRef<HTMLDivElement>(null);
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
      { threshold: 0.6 },
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return (
    <Plate>
      <div ref={ref} data-project-card className="texture-bg relative aspect-[16/9] overflow-hidden">
        <ProjectVisual slug={slug} />
        <a href={`${SITE}/work/${slug}`} tabIndex={-1} aria-hidden="true" className="absolute inset-0 z-10" />
      </div>
    </Plate>
  );
}

const earlier = [
  { slug: 'query-language', name: 'JupiterOne', says: 'A first query used to take 21 days. With this builder, it took 1.' },
  { slug: 'expansion', name: 'Signal Sciences', says: 'Bot defense, made from the platform customers already had.' },
];

/** The current work large, then the two before it side by side. */
export function Work() {
  return (
    <>
      <Item first name="Sublime Security" action={{ label: 'Read the case study', href: `${SITE}/work/sublime-agents` }} figure={<Picture slug="sublime-agents" />}>
        I lead design for ADÉ, an agent that answers a missed threat with a new rule in under 2 hours, not days.
      </Item>
      <div className={`${measure} mt-16 grid gap-x-16 gap-y-16 md:mt-28 md:grid-cols-2`}>
        {earlier.map(p => (
          <article key={p.slug} className="flex flex-col">
            <h3 className={`${serif} text-[1.625rem] leading-[1.15] tracking-[-0.01em]`}>{p.name}</h3>
            <p className="mt-2.5 text-[15px] leading-relaxed text-pretty text-muted-foreground">{p.says}</p>
            <div className="mt-4 mb-7 md:mb-9">
              <Go label="Read the case study" href={`${SITE}/work/${p.slug}`} />
            </div>
            <div className="mt-auto">
              <Picture slug={p.slug} />
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

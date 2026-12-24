/** @studio-id z29gs4rdpkeb3kc2 */
import { useEffect, useState } from 'react';
import { Frame, defineVisual, useFormat } from '@module/visuals';
import { PatternArt, type PatternVisual } from '@/systems/website/components/pattern-engine';
import { useReduced } from '@/systems/website/components/theme-hooks';

// Pattern Engine, featured: the real feature art of five Unknown Arts articles, one after another, each moving.
// The settings are the articles' own (their `visual` frontmatter on itspatmorgan.com).
export const visual = defineVisual({ format: 'board-wide', alsoAt: ['social-portrait'], type: 'article-cover', loop: { seconds: 35 }, still: 6, status: 'selected' });

export const ARTICLES: { title: string; slug: string; visual: Omit<PatternVisual, 'version'> }[] = [
  { title: 'Curate Your Context', slug: 'curate-your-context', visual: { pattern: 'planet', seed: 76 } },
  { title: 'When Creation Becomes Compulsion', slug: 'when-creation-becomes-compulsion', visual: { pattern: 'cracks', seed: 946 } },
  { title: 'Default It or Design It', slug: 'default-it-or-design-it', visual: { pattern: 'truchet', seed: 164 } },
  { title: '3 Models for Framing Software Complexity', slug: '3-models-for-framing-software-complexity', visual: { pattern: 'reaction-diffusion', seed: 227 } },
  { title: 'Be a Skill Surfer', slug: 'be-a-skill-surfer', visual: { pattern: 'field', seed: 626 } },
];

export default function ArtReel() {
  const format = useFormat(visual);
  const reduced = useReduced();
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (reduced) return;
    const timer = setInterval(
      () => setIndex(i => (i + 1) % ARTICLES.length),
      (visual.loop!.seconds / ARTICLES.length) * 1000,
    );
    return () => clearInterval(timer);
  }, [reduced, index]);
  return (
    <Frame format={format}>
      <PatternArt visual={ARTICLES[index]!.visual} />
      <div className='absolute top-6 right-6 flex gap-2'>
        {ARTICLES.map((article, i) => (
          <button
            key={article.slug}
            type='button'
            aria-label={article.title}
            onClick={() => setIndex(i)}
            className='flex h-5 items-center'
          >
            <span
              className={
                i === index
                  ? 'block h-1.5 w-7 rounded-full bg-[#c98a5a] transition-all duration-500'
                  : 'block h-1.5 w-1.5 rounded-full bg-[#c98a5a]/40 transition-all duration-500 hover:bg-[#c98a5a]/80'
              }
            />
          </button>
        ))}
      </div>
    </Frame>
  );
}

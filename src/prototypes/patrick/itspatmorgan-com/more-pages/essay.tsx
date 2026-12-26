/** @studio-id xqq9chpa0h15hx0a */
import { useLayoutEffect, useRef } from 'react';
import { Article } from '@/systems/uads/components/article';
import { EssayArt, monthOf, useEssays } from '@/systems/uads/components/essay-timeline';
import { Opens } from '@/systems/uads/components/opens';
import { visualSearch } from '@/systems/uads/components/pattern-engine';
import { useDark } from '@/systems/uads/components/theme-hooks';
import { link, listed, Out, rowLink, small } from '@/systems/uads/components/type';
import { HERE, PATTERNS } from '../_data/site';
import { Words } from '../_data/essays/how-i-rebuilt';
import { EssayLink } from '../_components/essay-link';
import { Site } from '../_components/site';

// What every essay's page is, shown with one that has most of what an essay can: parts, pictures, lists and a lot of links. It has what
// its page on itspatmorgan.com has, and ends with the essays on either side of it.

/**
 * A title cut at a word to fit its lines, measured where it's drawn: CSS's line clamp drops its ellipsis on right-aligned text in
 * Chrome, as the Newer column is. Until the page runs, CSS clamps it.
 */
function Fitted({ title, className }: { title: string; className: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      el.textContent = title;
      const words = title.split(' ');
      while (words.length > 1 && el.scrollHeight > el.clientHeight + 1) {
        words.pop();
        el.textContent = `${words.join(' ').replace(/[\s:,;.—–-]+$/, '')}…`;
      }
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(el.parentElement ?? el);
    return () => watch.disconnect();
  }, [title]);
  return (
    <span ref={ref} aria-hidden="true" title={title} className={className}>
      {title}
    </span>
  );
}

function Beside({ at }: { at: number }) {
  const everyEssay = useEssays();
  const root = useRef<HTMLElement>(null);
  const dark = useDark(root);
  return (
    <nav ref={root} aria-label="More essays" className="mt-12 grid border-y border-(--line) md:mt-16 md:grid-cols-2 md:gap-x-8">
      {[{ i: at + 1, says: '← Older' }, { i: at - 1, says: 'Newer →' }].map(({ i, says }, k) => {
        const e = everyEssay[i];
        return e && (
          <EssayLink key={e.slug} slug={e.slug} className={`group flex items-center gap-5 py-5 ${k ? 'max-md:border-t border-(--line) md:flex-row-reverse md:text-right' : ''}`}>
            <EssayArt essay={e} dark={dark} plays className="w-16 shrink-0 border border-(--line) transition-colors group-hover:border-(--pen)" />
            <span>
              <span className={`${small} block`}>{says}</span>
              <Fitted title={e.title} className={`${listed} ${rowLink} mt-1 line-clamp-2`} />
              <span className="sr-only">{e.title}</span>
              <span className="sr-only">{monthOf(e.date)}</span>
            </span>
          </EssayLink>
        );
      })}
    </nav>
  );
}

function Essay() {
  const everyEssay = useEssays();
  const at = everyEssay.findIndex(e => e.slug === HERE);
  const essay = everyEssay[at];
  if (!essay) return null;
  return (
      <Article
        essay={essay}
        opens={visual => <Opens name="Pattern Engine" label="Open in Pattern Engine" {...PATTERNS(visualSearch(visual, { article: essay.slug }))} />}
        source={<>First published in <a href="https://www.unknownarts.com/p/how-i-rebuilt-my-portfolio-with-claude" target="_blank" rel="noopener noreferrer" className={`${link} whitespace-nowrap`}>Unknown Arts <Out /></a></>}
        after={<Beside at={at} />}
      >
        <Words />
      </Article>
  );
}

export default function EssayPage() {
  return (
    <Site in="writing" view="essay">
      <Essay />
    </Site>
  );
}

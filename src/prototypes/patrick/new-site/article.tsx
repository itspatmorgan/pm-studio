/** @studio-id xqq9chpa0h15hx0a */
import { useRef } from 'react';
import { Link } from '@module/prototypes';
import { Article } from '@/systems/paper/components/article';
import { EssayArt, everyEssay, monthOf } from '@/systems/paper/components/essay-timeline';
import { Opens } from '@/systems/paper/components/opens';
import { visualSearch } from '@/systems/paper/components/pattern-engine';
import { useDark } from '@/systems/paper/components/theme-hooks';
import { link, Out, serif } from '@/systems/paper/components/type';
import { HERE, PATTERNS } from './_data/site';
import { Words } from './_data/essays/how-i-rebuilt';
import { EssayLink } from './_components/essay-link';
import { Site } from './_components/site';

// What every essay's page is, shown with one that has most of what an essay can: parts, pictures, lists and a lot of links. It has what
// its page on itspatmorgan.com has, and ends with the essays on either side of it.

const at = everyEssay.findIndex(e => e.slug === HERE);
const essay = everyEssay[at];

function Beside() {
  const root = useRef<HTMLElement>(null);
  const dark = useDark(root);
  return (
    <nav ref={root} aria-label="More essays" className="mt-(--section) grid border-y border-foreground/20 md:grid-cols-2 md:gap-x-10">
      {[{ i: at + 1, says: '← Older' }, { i: at - 1, says: 'Newer →' }].map(({ i, says }, k) => {
        const e = everyEssay[i];
        return e && (
          <EssayLink key={e.slug} slug={e.slug} className={`group flex items-center gap-5 py-5 ${k ? 'max-md:border-t border-foreground/20 md:flex-row-reverse md:text-right' : ''}`}>
            <EssayArt essay={e} dark={dark} plays className="w-16 shrink-0 border border-foreground/20 transition-colors group-hover:border-(--pen)" />
            <span>
              <span className="block text-[14px] text-muted-foreground">{says}</span>
              <span className={`${serif} mt-1 block text-[1.25rem] leading-[1.2] decoration-foreground/40 decoration-1 underline-offset-4 group-hover:underline`}>{e.title}</span>
              <span className="sr-only">{monthOf(e.date)}</span>
            </span>
          </EssayLink>
        );
      })}
    </nav>
  );
}

export default function EssayPage() {
  return (
    <Site in="writing">
      <Article
        essay={essay}
        back={<Link to="writing" className={link}>All writing</Link>}
        opens={visual => <Opens name="Pattern Engine" label="Open in Pattern Engine" {...PATTERNS(visualSearch(visual, { article: essay.slug }))} />}
        aside={<p>First published in <a href="https://www.unknownarts.com/p/how-i-rebuilt-my-portfolio-with-claude" target="_blank" rel="noopener noreferrer" className={`${link} whitespace-nowrap`}>Unknown Arts <Out /></a></p>}
        after={<Beside />}
      >
        <Words />
      </Article>
    </Site>
  );
}

/** @studio-id z7n6ywrkmm4xfjq3 */
import { Link } from '@module/prototypes';
import { Caption } from '@/systems/uads/components/figure';
import { PassageDrawing, passages } from '@/systems/uads/components/ovid';
import { PageTitle } from '@/systems/uads/components/page-title';
import { COLUMNS, wide } from '@/systems/uads/components/section';
import { listed, rowLink } from '@/systems/uads/components/type';
import { ArrowRight01Icon, HugeiconsIcon } from '@/systems/uads/libraries/icons';
import { Site } from '../_components/site';

// The page for an address that leads nowhere. Beside the ways back is a part of Daedalus's story, as the pages about him end on one: the
// labyrinth he built, with so many winding ways that he could hardly find the door again himself. It's framed on the paper a project's card
// stands on, since it's the one thing on the page to look at.

const ways = [
  { to: 'home', name: 'Home' },
  { to: 'work', name: 'Work' },
  { to: 'writing', name: 'Writing' },
  { to: 'design-studio', name: 'Design Studio' },
];

export default function NotFound() {
  const { says, line } = passages.lost;
  return (
    <Site in="not-found">
      <div className={wide}>
        <PageTitle title="Page not found">There’s nothing at this address. These are the ways back.</PageTitle>
        <div className={`${COLUMNS} max-md:gap-y-(--opening)`}>
          {/* Each way is a row that's a link from end to end, so it's underlined only under the pointer. */}
          <nav aria-label="Ways back" className="md:col-span-4">
            <ul className="border-b border-(--line)">
              {ways.map(w => (
                <li key={w.to} className="border-t border-(--line)">
                  <Link to={w.to} className="group flex items-center justify-between gap-4 py-4">
                    <span className={`${listed} ${rowLink}`}>{w.name}</span>
                    <HugeiconsIcon icon={ArrowRight01Icon} size={18} strokeWidth={1.8} aria-hidden="true" className="shrink-0 text-muted-foreground transition-[color,translate] group-hover:translate-x-0.5 group-hover:text-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <figure className="min-w-0 md:col-span-8 md:col-start-5">
            <div className="texture-bg relative aspect-[4/3] overflow-hidden border border-(--line) sm:aspect-[3/2]">
              {/* Its walls keep clear of the frame, as a drawing's margin does. */}
              <div className="absolute inset-x-4 inset-y-5 sm:inset-y-8">
                <PassageDrawing of="lost" />
              </div>
            </div>
            <Caption aside={<span className="not-italic">Ovid, Metamorphoses {line}</span>}>{says}</Caption>
          </figure>
        </div>
      </div>
    </Site>
  );
}

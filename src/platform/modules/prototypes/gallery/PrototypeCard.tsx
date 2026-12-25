import { Link } from '@tanstack/react-router';
import { CursorInWindowIcon } from '@hugeicons/core-free-icons';
import { Badge } from '@/platform/systems/studio/components/badge';
import { Card } from '@/platform/systems/studio/components/card';
import { ContributorAvatar } from '@/platform/app/shell/ContributorAvatar';
import { CollectionCard } from '@/platform/app/items/CollectionCard';
import { ItemCover, drawsCovers } from '@/platform/app/items/ItemCover';
import { ItemRow } from '@/platform/app/items/ItemRow';
import { formatDate, prototypeLink } from '@/platform/app/data/manifest';
import type { PrototypeInfo } from '@/platform/app/data/types';
import PrototypeCardMenu from './PrototypeCardMenu';

const nameOf = (p: PrototypeInfo) => p.contributor || p.contributorKey;

// A prototype's card, on the gallery.
export default function PrototypeCard({ prototype: p }: { prototype: PrototypeInfo }) {
  return (
    <CollectionCard
      link={prototypeLink(p)}
      icon={CursorInWindowIcon}
      title={p.title}
      cover={p.cover && drawsCovers ? <ItemCover key={p.cover} item={p} /> : undefined}
      archived={p.status === 'archived'}
      meta={
        <>
          <ContributorAvatar name={nameOf(p)} github={p.contributorGithub} avatar={p.contributorAvatar} />
          <span className='truncate'>{nameOf(p).split(' ')[0]}</span>
          {p.created && <span>· {formatDate(p.created)}</span>}
        </>
      }
      menu={<PrototypeCardMenu proto={p} />}
    />
  );
}

// A guide to the studio (meta.json "guide"), above the gallery's collection: as wide as the page, on the page's own
// surface, with the sentence that says what it explains in place of who made it and when.
export function GuideCard({ prototype: p }: { prototype: PrototypeInfo }) {
  return (
    <div className='group/card-wrap relative'>
      <Link
        {...(prototypeLink(p) as object as { to: never })}
        className='block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background'
      >
        <Card className='gap-0 bg-muted/50 py-0 transition-colors hover:bg-muted sm:flex-row'>
          <div className='flex flex-1 flex-col items-start justify-center gap-2 p-6 sm:py-8'>
            <Badge variant='outline'>Guide to this studio</Badge>
            <h2 className='mt-1 text-xl leading-snug font-semibold tracking-tight text-foreground'>{p.title}</h2>
            <p className='max-w-[44ch] text-sm leading-relaxed text-muted-foreground'>{p.guide}</p>
          </div>
          {p.cover && drawsCovers && (
            <div className='max-sm:order-first sm:w-[45%]'>
              <ItemCover key={p.cover} item={p} />
            </div>
          )}
        </Card>
      </Link>
      <PrototypeCardMenu proto={p} />
    </div>
  );
}

// A prototype's row, in the gallery's list view and on the front page. `byline` adds who made it.
export function PrototypeRow({
  prototype: p,
  byline = true,
  showCreated = false,
}: {
  prototype: PrototypeInfo;
  byline?: boolean;
  showCreated?: boolean;
}) {
  return (
    <ItemRow
      link={prototypeLink(p)}
      icon={CursorInWindowIcon}
      title={p.title}
      meta={
        byline || (showCreated && p.created) ? (
          <>
            {byline && nameOf(p).split(' ')[0]}
            {showCreated && p.created && (
              <span>
                {byline && ' · '}
                {formatDate(p.created)}
              </span>
            )}
          </>
        ) : undefined
      }
      archived={p.status === 'archived'}
      menu={<PrototypeCardMenu proto={p} inline />}
    />
  );
}

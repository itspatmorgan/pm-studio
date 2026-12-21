import { ArrowUpRight01Icon, GithubIcon, HugeiconsIcon, PlayIcon } from '../../libraries/icons';
import { SiteLink } from '../site-shell';
import { cn } from 'cn';

// The Links page's cards and lists, ported from itspatmorgan.com's src/components/LinkCard.astro and LinkList.astro, with their
// types from src/data/links.ts. The card's styles are styles/site/link-card.css, its <style> block as written.

type LinkCardProps = {
  label: string;
  /** One short line under the label. */
  detail: string;
  href: string;
  /** A real picture of the destination: an article's art, a media cover, or a page's share card. */
  image: string;
  /** "right" shows a share card's visual alone, past its headline. "mark" fits a logo inside a small row picture. */
  focus?: 'center' | 'right' | 'mark';
  /** Marks a video, with a play badge over the picture. */
  video?: boolean;
  /** Sets the label larger, for the page's lead card. */
  featured?: boolean;
};

/** A row in a section's list: a small square picture, or the GitHub mark. */
type LinkRow = Omit<LinkCardProps, 'video' | 'image' | 'featured'> & { image: string | 'github' };

const isExternal = (href: string) => /^https?:/.test(href);
const externalProps = (href: string) => (isExternal(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {});

/** An image card: a real picture of the destination, at the share card's proportions (16:9 for video), over its label and one line. */
function LinkCard({ label, detail, href, image, focus = 'center', video = false, featured = false }: LinkCardProps) {
  return (
    <SiteLink
      href={href}
      {...externalProps(href)}
      className="link-card group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-all duration-300 hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-md hover:shadow-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:hover:shadow-black/20"
    >
      <span className={cn('relative block overflow-hidden border-b border-border bg-muted', video ? 'aspect-video' : 'aspect-[1200/630]')}>
        <img src={image} alt="" loading="lazy" decoding="async" className={cn('link-card-image block h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]', focus === 'right' && 'link-card-zoom')} />
        {video && (
          <span className="absolute inset-0 grid place-items-center">
            <span className="grid size-12 place-items-center rounded-full bg-black/55 text-white shadow-lg backdrop-blur-sm transition-transform duration-300 group-hover:scale-105">
              <HugeiconsIcon icon={PlayIcon} size={20} strokeWidth={2} className="translate-x-px" />
            </span>
          </span>
        )}
      </span>
      <span className="flex items-start gap-3 px-4 py-3">
        <span className="min-w-0 flex-1">
          <span className={cn('block leading-snug font-medium text-pretty', featured ? 'text-lg tracking-tight' : 'text-[15px]')}>{label}</span>
          <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">{detail}</span>
        </span>
        {isExternal(href) && <HugeiconsIcon icon={ArrowUpRight01Icon} size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-muted-foreground/70 transition-colors group-hover:text-foreground" />}
      </span>
    </SiteLink>
  );
}

/** A short list of links under a section's image card: a small square picture, a label and one line per row, in one bordered group. */
function LinkList({ rows }: { rows: LinkRow[] }) {
  return (
    <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
      {rows.map(row => (
        <SiteLink
          key={row.href}
          href={row.href}
          {...externalProps(row.href)}
          className="link-row group flex items-center gap-3 px-3 py-2.5 transition-colors hover:bg-foreground/[0.03] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
        >
          <span className="relative block size-11 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
            {row.image === 'github' ? (
              <span className="absolute inset-0 grid place-items-center text-foreground/80">
                <HugeiconsIcon icon={GithubIcon} size={20} />
              </span>
            ) : (
              <img src={row.image} alt="" loading="lazy" decoding="async" className={cn('block h-full w-full', row.focus === 'mark' ? 'object-contain p-2.5' : 'object-cover', row.focus === 'right' ? 'object-right' : 'object-center')} />
            )}
          </span>
          <span className="min-w-0 flex-1">
            <span className="line-clamp-2 block text-sm leading-snug font-medium transition-colors group-hover:text-accent">{row.label}</span>
            <span className="mt-0.5 block truncate text-[13px] leading-snug text-muted-foreground">{row.detail}</span>
          </span>
          {isExternal(row.href) && <HugeiconsIcon icon={ArrowUpRight01Icon} size={15} strokeWidth={1.75} className="shrink-0 text-muted-foreground/70 transition-colors group-hover:text-foreground" />}
        </SiteLink>
      ))}
    </div>
  );
}

export { LinkCard, LinkList, type LinkCardProps, type LinkRow };

import { ArrowUpRight01Icon, HugeiconsIcon } from '../../libraries/icons';

// The type, as class names, since a name here may be a heading, a link or a line in a table. Newsreader says it and Geist explains it.

/** Newsreader, with its lines kept even. */
export const serif = 'font-serif text-balance';
/** A page's own title, or a sentence that stands alone. */
export const statement = `${serif} font-[380] tracking-[-0.02em]`;
/** What's said of a figure, as Tufte sets his: small, in italic, and only what can't be seen. */
export const caption = `${serif} text-[15px] leading-snug italic text-muted-foreground tabular-nums`;
/** A link in a run of words. */
export const link = 'text-foreground underline decoration-foreground/25 underline-offset-[5px] transition-colors hover:decoration-foreground';
/** A name that's a link. */
export const nameLink = 'underline decoration-foreground/30 decoration-1 underline-offset-[6px] transition-colors hover:decoration-foreground group-hover:decoration-foreground';

/** Marks a link that leaves his own sites, which opens in a new tab. A link that stays gets a plain arrow. */
export function Out({ size = 14, className = '' }: { size?: number; className?: string }) {
  return <HugeiconsIcon icon={ArrowUpRight01Icon} size={size} strokeWidth={1.8} aria-hidden="true" className={`inline-block shrink-0 ${className}`} />;
}

import { ArrowUpRight01Icon, HugeiconsIcon } from '../../libraries/icons';

// The type, as class names, since a name here may be a heading, a link or a line in a table. Newsreader says it and Geist explains it.

/** Newsreader, with its lines kept even. */
export const serif = 'font-serif text-balance';
/** A page's own title, or a sentence that stands alone. */
export const statement = `${serif} font-[380] tracking-[-0.02em]`;
/** The headline of a part of a page, and someone's words set large: 48px, and 32px on a phone. */
export const heading = `${statement} text-(length:--heading) leading-[1.08]`;
/** The name a part of a page hangs from, with its own things under it, such as a job on Work: 32px, and 28px on a phone. */
export const lead = `${serif} text-[1.75rem] leading-[1.12] tracking-[-0.015em] md:text-[2rem]`;
/** The name of a thing that has its own description: 24px. */
export const name = `${serif} text-[1.5rem] leading-[1.15] tracking-[-0.01em]`;
/** A name in a list of them: 20px. */
export const listed = `${serif} text-[1.25rem] leading-[1.2]`;

// Geist comes in three sizes. Links and buttons that stand by themselves are the middle one.
/** What introduces something: 17px. */
export const intro = 'text-[17px] leading-[1.6] text-pretty';
/** What describes it: 15px. */
export const body = 'text-[15px] leading-[1.6] text-pretty text-muted-foreground';
/** When, how many, and what's on a control: 14px. */
export const small = 'text-[14px] leading-snug text-muted-foreground tabular-nums';

/** What's said of a figure, as Tufte sets his: small, in italic, and only what can't be seen. */
export const caption = `${serif} text-[15px] leading-snug italic text-muted-foreground tabular-nums`;
const line = 'decoration-foreground/40 decoration-1 underline-offset-[5px]';
/** A link, in a run of words or by itself. */
export const link = `text-foreground underline ${line} transition-colors hover:decoration-foreground`;
/** A name that's a link, or the name on something that is. */
export const nameLink = `underline ${line} transition-colors hover:decoration-foreground group-hover:decoration-foreground`;
/** A name in a list where the whole row is the link. The row says so itself, so it's only underlined under the pointer. */
export const rowLink = `${line} group-hover:underline`;

/** Marks a link that leaves his own sites, which opens in a new tab. A link that stays gets a plain arrow. */
export function Out({ size = 14, className = '' }: { size?: number; className?: string }) {
  return <HugeiconsIcon icon={ArrowUpRight01Icon} size={size} strokeWidth={1.8} aria-hidden="true" className={`inline-block shrink-0 ${className}`} />;
}

import type { ReactNode } from 'react';

// What a page most wants someone to do. Sand is too quiet on paper to ask, so it's black there and sand at night.

const sizes = { medium: 'h-11 px-5 text-[15px]', large: 'h-14 px-8 text-[17px]' };
export const button = (size: keyof typeof sizes = 'medium') => `inline-flex items-center gap-1.5 bg-foreground text-background transition-opacity hover:opacity-85 dark:bg-(--stock) dark:text-(--on-stock) ${sizes[size]}`;

const control = 'flex h-10 cursor-pointer items-center justify-center gap-2.5 border-(--line) bg-background px-4 text-[14px] whitespace-nowrap transition-colors hover:bg-(--stock) hover:text-(--on-stock) focus-visible:bg-(--stock) focus-visible:text-(--on-stock) disabled:pointer-events-none disabled:text-muted-foreground/60';
/** Everything else there is to press: a hairline around it, and sand under the pointer. */
export const outlined = `${control} border`;
/** The same, in the bottom corner of a frame, whose own edge is its other two sides. */
export const cornered = `${control} absolute right-0 bottom-0 z-10 border-t border-l`;
/** An icon in a cell of a ruled bar, as in the running head: as tall as the bar, a hairline on its left, and sand under the pointer. */
export const celled = 'grid w-14 shrink-0 cursor-pointer place-items-center border-l border-(--line) transition-colors hover:bg-(--stock) hover:text-(--on-stock) focus-visible:bg-(--stock) focus-visible:text-(--on-stock) focus-visible:-outline-offset-2! aria-disabled:pointer-events-none aria-disabled:not-focus-visible:text-muted-foreground/60 aria-disabled:focus-visible:text-(--on-stock)/50';
/** One of a few, side by side in a ruled row. The one it's on is in sand. */
export const choice = 'flex h-10 items-center justify-center gap-2 border-(--line) text-[14px] whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground aria-pressed:bg-(--stock) aria-pressed:text-(--on-stock)';
/** One of a few pictures. Sand would be lost behind it, so the one it's on is outlined. */
export const pick = 'relative block w-full cursor-pointer overflow-hidden border border-(--line) transition-colors hover:border-(--pen) aria-pressed:border-(--pen) aria-pressed:outline aria-pressed:outline-(--pen)';

export function Button({ href, out, size, children }: { href: string; /** It leaves his sites, so it opens beside them. */ out?: boolean; size?: keyof typeof sizes; children: ReactNode }) {
  return <a href={href} {...(out ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className={button(size)}>{children}</a>;
}

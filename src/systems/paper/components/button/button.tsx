import type { ReactNode } from 'react';

// What a page most wants someone to do. Sand is too quiet on paper to ask, so it's black there and sand at night.

const sizes = { medium: 'h-11 px-5 text-[15px]', large: 'h-14 px-8 text-[17px]' };
export const button = (size: keyof typeof sizes = 'medium') => `inline-flex items-center gap-1.5 bg-foreground text-background transition-opacity hover:opacity-85 dark:bg-(--stock) dark:text-(--on-stock) ${sizes[size]}`;

export function Button({ href, out, size, children }: { href: string; /** It leaves his sites, so it opens beside them. */ out?: boolean; size?: keyof typeof sizes; children: ReactNode }) {
  return <a href={href} {...(out ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className={button(size)}>{children}</a>;
}

import type { ComponentProps } from 'react';
import { Link } from '@module/prototypes';
import { HERE, SITE } from '../_data/site';

/** Opens an essay: here if its page is, and on the live site if not. */
export function EssayLink({ slug, ...props }: { slug: string } & Omit<ComponentProps<'a'>, 'href' | 'ref'>) {
  return slug === HERE ? <Link to="more-pages/essay" {...props} /> : <a href={`${SITE}/writing/${slug}`} {...props} />;
}

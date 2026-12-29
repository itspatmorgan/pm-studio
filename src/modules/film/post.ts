// A post's words as X shows and counts them, for the thread on a prototype's Films page (Thread.tsx).
export const LINK = /https?:\/\/[^\s]+/g;

/** The most a post holds. */
export const LIMIT = 280;

/** How long a post is: every link counts as 23, and what isn't in X's own ranges, such as an emoji, as two. */
export function postLength(words: string) {
  const light = (c: number) => c <= 4351 || (c >= 8192 && c <= 8205) || (c >= 8208 && c <= 8223) || (c >= 8242 && c <= 8247);
  const links = words.match(LINK)?.length ?? 0;
  return [...words.replace(LINK, '')].reduce((sum, c) => sum + (light(c.codePointAt(0)!) ? 1 : 2), links * 23);
}

/** A link as it's shown: no https://, and only the start of a long path. */
export function linkShown(link: string) {
  if (!URL.canParse(link)) return link;
  const { host, pathname, search } = new URL(link);
  const rest = `${pathname}${search}`.replace(/^\/$/, '');
  return `${host.replace(/^www\./, '')}${rest.length > 15 ? `${rest.slice(0, 15)}…` : rest}`;
}

export type PostPart = { text: string; href?: string; source: string };

/** A post's words in the pieces it's drawn in: its links and names, and what's between. `source` is the part of the words each stands for. */
export const postParts = (words: string): PostPart[] =>
  words
    .split(new RegExp(`(${LINK.source}|@\\w+)`, 'g'))
    .filter(Boolean)
    .map(source => {
      if (/^https?:/.test(source)) return { source, text: linkShown(source), href: source };
      if (/^@\w+$/.test(source)) return { source, text: source, href: `https://x.com/${source.slice(1)}` };
      return { source, text: source };
    });

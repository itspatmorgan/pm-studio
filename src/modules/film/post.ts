// A post's words as X shows and counts them, for the page a thread is looked over on (node/review.ts). The page has these same functions,
// so each uses only what's exported here.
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

export const escapeHtml = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** A post's words as HTML, its links and names in color. */
export const postHtml = (words: string) =>
  words
    .split(new RegExp(`(${LINK.source}|@\\w+)`, 'g'))
    .map(part => {
      if (/^https?:/.test(part)) return `<a href="${escapeHtml(part)}" target="_blank" rel="noreferrer">${escapeHtml(linkShown(part))}</a>`;
      if (/^@\w+$/.test(part)) return `<a href="https://x.com/${part.slice(1)}" target="_blank" rel="noreferrer">${part}</a>`;
      return escapeHtml(part);
    })
    .join('');

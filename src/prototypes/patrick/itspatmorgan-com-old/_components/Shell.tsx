import type { ReactNode } from 'react';
import { Link } from '@module/prototypes';
import { SiteShell, type NavKey, type RenderSiteLink } from '@/systems/website/components/site-shell';
import { sampledPosts } from '../_data/writing';

// Every site path resolves to a page in this prototype or the live site. Only the sampled articles
// have bodies here; the other articles open on the live site.
const sampled = new Set(sampledPosts.map(post => post.id));
const labRedirects: Record<string, string> = {
  '/lab/pattern-engine': 'https://studio.itspatmorgan.com/prototypes/vjwrvf5t8z1cbwy3/artifacts/tc3b4fm8y98jv6nx',
  '/lab/pixel-wave': 'https://studio.itspatmorgan.com/systems/v4576ka1mbpbqdp1/components/pixel-wave-text',
  '/lab/pixel-mark': 'https://studio.itspatmorgan.com/systems/v4576ka1mbpbqdp1/components/logo',
};
// Keep the Link paths literal so Studio can repair them when a page is renamed.
const renderLink: RenderSiteLink = ({ href, ...props }) => {
  const [path, query = ''] = href.split('?');
  switch (path) {
    case '/':
      return <Link to="home" {...props} />;
    case '/about':
      return <Link to="about" {...props} />;
    case '/work':
      return <Link to="work/work" {...props} />;
    case '/work/sublime-agents':
      return <Link to="work/sublime-agents" {...props} />;
    case '/work/query-language':
      return <Link to="work/query-language" {...props} />;
    case '/work/expansion':
      return <Link to="work/expansion" {...props} />;
    case '/work/design-studio':
      return <Link to="work/design-studio" {...props} />;
    case '/design-studio':
      return <Link to="design-studio" {...props} />;
    case '/writing':
      return query ? <Link to={`writing/writing?${query}`} {...props} /> : <Link to="writing/writing" {...props} />;
    case '/studio':
      return <Link to="studio" {...props} />;
    case '/links':
      return <Link to="links" {...props} />;
    case '/community':
      return <Link to="community" {...props} />;
    case '/colophon':
      return <Link to="colophon" {...props} />;
  }
  // The site's public/_redirects: the Lab became the Studio feed, and each experiment lives on in Studio.
  if (path === '/lab' || path.startsWith('/lab/')) {
    const studio = labRedirects[path];
    return studio ? <a href={`${studio}${query ? `?${query}` : ''}`} target="_blank" rel="noopener noreferrer" {...props} /> : <Link to="studio" {...props} />;
  }
  if (path.startsWith('/writing/') && sampled.has(path.slice('/writing/'.length)))
    return <Link to={`writing/article?article=${path.slice('/writing/'.length)}`} {...props} />;
  return <a href={`https://itspatmorgan.com${href}`} {...props} />;
};

export function Shell({ current, template, footer, bare, children }: { current?: NavKey; template?: 'showcase' | 'reading'; footer?: boolean; bare?: boolean; children: ReactNode }) {
  return (
    <SiteShell current={current} template={template} footer={footer} bare={bare} renderLink={renderLink}>
      {children}
    </SiteShell>
  );
}

/** The showcase template's shell: 1024px of content in 1136px. */
export const showcaseShell = 'mx-auto w-full max-w-[1136px] px-6 sm:px-8 lg:px-14';
export const inlineLink = 'text-foreground underline underline-offset-4 transition-colors hover:text-accent';

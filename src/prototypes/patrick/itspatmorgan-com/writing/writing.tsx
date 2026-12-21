/** @studio-id j1bdd8ehwk2abnx4 */
import { useState } from 'react';
import { PageHeader, social } from '@/systems/website/components/site-shell';
import { ArticleListItem } from '@/systems/website/components/article-list-item';
import { Shell, inlineLink } from '../_components/Shell';
import { posts } from '../_data/writing';

// Recreates itspatmorgan.com/writing (src/pages/writing/index.astro), reading template: every article, with a filter for the
// featured ones. Themes are only set on the featured articles so far, so the site waits to filter by them.
const chip =
  'rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground transition-colors duration-200 hover:border-foreground hover:text-foreground aria-pressed:bg-muted aria-pressed:text-foreground';

export default function Writing() {
  const [filter, setFilter] = useState<'all' | 'featured'>('all');
  const filters = [
    { id: 'all' as const, label: 'All', count: posts.length },
    { id: 'featured' as const, label: 'Featured', count: posts.filter(post => post.featured).length },
  ];

  return (
    <Shell current="writing">
      <PageHeader
        title="Writing"
        lead={
          <>
            Every article from my newsletter since 2022, on AI, design, and systems thinking. Subscribe to{' '}
            <a href={social.newsletter} target="_blank" rel="noopener noreferrer" className={inlineLink}>
              Unknown Arts
            </a>{' '}
            for new ones.
          </>
        }
      >
        <div className="mt-8 flex flex-wrap gap-2" aria-label="Filter articles">
          {filters.map(item => (
            <button key={item.id} type="button" className={chip} aria-pressed={filter === item.id} onClick={() => setFilter(item.id)}>
              {item.label} <span className="text-muted-foreground/70">{item.count}</span>
            </button>
          ))}
        </div>
      </PageHeader>
      <section className="mx-auto max-w-3xl px-6 pb-24">
        <div className="flex flex-col gap-2">
          {posts
            .filter(post => filter === 'all' || post.featured)
            .map(post => (
              <ArticleListItem key={post.id} id={post.id} title={post.title} description={post.description} publishedDate={post.publishedDate} theme={post.theme} />
            ))}
        </div>
      </section>
    </Shell>
  );
}

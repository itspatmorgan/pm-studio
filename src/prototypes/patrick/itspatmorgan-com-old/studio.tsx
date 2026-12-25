/** @studio-id 0nqn30vdpf1wkypp */
import { PageHeader } from '@/systems/website/components/site-shell';
import { StudioFeedVisual } from '@/systems/website/components/studio-feed';
import { Shell, inlineLink } from './_components/Shell';
import { feedItems } from './_components/feed';
import { studioUrl } from './_data/studio-feed';
import { SiteLink } from '@/systems/website/components/site-shell';

// Recreates itspatmorgan.com/studio (src/pages/studio.astro), reading template: the visuals featured in Patrick's own Design Studio,
// less the case studies, as a running feed. One column, like a timeline: the visual first, then only what a visitor needs to read
// it and a way into Studio. A visual the site draws live plays in one wide frame; the rest are Studio's stills.
const external = { target: '_blank', rel: 'noopener noreferrer' };

export default function Studio() {
  return (
    <Shell current="studio">
      <PageHeader
        title="Studio feed"
        lead={
          <>
            Explorations in motion, interaction and visual craft, picked from my own studio. It runs on{' '}
            <SiteLink href="/design-studio" className={inlineLink}>
              Design Studio
            </SiteLink>
            , the open-source prototyping environment I build, and every piece opens there, live.
          </>
        }
      >
        <a href={studioUrl} {...external} className="mt-8 inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-sm font-medium transition-colors hover:bg-secondary">
          Open the studio ↗
        </a>
      </PageHeader>

      <section className="mx-auto max-w-3xl px-6 pb-24">
        <ol className="grid gap-12 sm:gap-16" aria-label="Studio feed">
          {feedItems.map(item => {
            const line = item.summary || item.caption;
            return (
              <li key={item.id}>
                <article>
                  <a href={item.href} {...external} className="group block" data-logo-cycle-trigger tabIndex={-1} aria-hidden="true">
                    <div
                      className="relative overflow-hidden rounded-xl border border-border bg-card transition-[translate,box-shadow] duration-300 ease-out group-hover:-translate-y-0.5 group-hover:shadow-md group-hover:shadow-black/5 dark:group-hover:shadow-black/20"
                      style={{ aspectRatio: item.drawing ? '1200 / 630' : `${item.width} / ${item.height}` }}
                    >
                      <StudioFeedVisual item={item} large />
                    </div>
                  </a>
                  <div className="mt-4 flex flex-wrap items-baseline gap-x-2">
                    <h2 className="font-medium tracking-tight">{item.title}</h2>
                    <p className="text-sm text-muted-foreground">{item.line}</p>
                  </div>
                  {line && <p className="mt-1.5 leading-relaxed text-muted-foreground">{line}</p>}
                  <a href={item.href} {...external} className="mt-3 inline-block text-sm font-medium text-foreground underline-offset-4 transition-colors hover:text-accent hover:underline">
                    Open in Studio ↗
                  </a>
                </article>
              </li>
            );
          })}
        </ol>
      </section>
    </Shell>
  );
}

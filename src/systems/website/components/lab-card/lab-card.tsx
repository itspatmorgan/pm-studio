import { useEffect, useRef } from 'react';
import { SiteLink } from '../site-shell';
import { Logo } from '../logo';
import { PixelWaveText, pixelWave, resetPixelWave, resolvePixelWave } from '../pixel-wave-text';
import { PatternArt } from '../pattern-engine';

// A Lab experiment card with a live preview, ported from itspatmorgan.com's src/components/lab/LabCard.astro,
// LabPreview.astro, and src/scripts/lab-previews.ts.

// Pattern Engine's card plays one of its patterns, as the site's Studio feed tile does.
function PatternEnginePreview() {
  return (
    <div className="absolute inset-0">
      <PatternArt visual={{ pattern: 'streamlines', seed: 256 }} pointer={false} />
      <div className="pointer-events-none absolute right-4 bottom-4 left-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-foreground/45">
        <span>Streamlines</span>
        <span className="text-foreground/25">seed 256</span>
      </div>
    </div>
  );
}

function PixelWavePreview() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const container = ref.current;
    const card = container?.closest('a');
    if (!container || !card) return;
    resolvePixelWave(container);
    let animating = false;
    let cancel = () => {};
    const replay = () => {
      if (animating) return;
      animating = true;
      resetPixelWave(container);
      cancel = pixelWave(container, 0);
      const chars = container.querySelectorAll('[data-pw-char]').length;
      window.setTimeout(() => (animating = false), chars * 80 + 700);
    };
    card.addEventListener('pointerenter', replay);
    return () => {
      card.removeEventListener('pointerenter', replay);
      cancel();
    };
  }, []);
  return (
    <div className="flex h-full items-center justify-center bg-background px-6 text-center">
      <PixelWaveText ref={ref} text="Pixel Wave Animation" as="p" className="max-w-md text-3xl leading-tight font-medium tracking-tight sm:text-4xl" />
      <div className="pointer-events-none absolute inset-x-6 bottom-6 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
    </div>
  );
}

function LabPreview({ preview, title }: { preview: string; title: string }) {
  return (
    <div className="texture-bg relative aspect-[1200/630] overflow-hidden bg-card">
      {preview === 'pattern-engine' ? (
        <PatternEnginePreview />
      ) : preview === 'pixel-wave' ? (
        <PixelWavePreview />
      ) : preview === 'pixel-mark' ? (
        <div className="flex h-full items-center justify-center bg-background">
          <Logo trigger="container" className="h-[72px] w-[72px]" />
        </div>
      ) : (
        <div className="flex h-full items-center justify-center px-6 text-center">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
        </div>
      )}
    </div>
  );
}

type LabCardProps = { title: string; description: string; href: string; preview: string; headingLevel?: 'h2' | 'h3' };

function LabCard({ title, description, href, preview, headingLevel: Heading = 'h2' }: LabCardProps) {
  return (
    <SiteLink href={href} className="group block">
      <article
        data-logo-cycle-trigger
        className="h-full overflow-hidden rounded-xl border border-border bg-card transition-all duration-300 group-hover:-translate-y-0.5 group-hover:shadow-md group-hover:shadow-black/5 dark:group-hover:shadow-black/20"
      >
        <LabPreview preview={preview} title={title} />
        <div className="p-4">
          <Heading className="mb-2 text-base font-semibold tracking-tight">{title}</Heading>
          <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
        </div>
      </article>
    </SiteLink>
  );
}

export { LabCard, LabPreview, type LabCardProps };

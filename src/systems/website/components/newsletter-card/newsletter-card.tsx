import collageCutout from '../../assets/images/site/unknown-arts/collage-cutout.webp';
import { social } from '../site-shell';
import { UAMark } from '../logo';

// The Unknown Arts newsletter card, ported from itspatmorgan.com's src/components/NewsletterCard.astro: Home's Writing section and
// the Links page both show it. Its styles are styles/site/newsletter-card.css, the component's <style> block as written.

type NewsletterCardProps = {
  /** Keep the phone composition (collage above, text below) at every screen size, for a column as narrow as a phone. */
  stacked?: boolean;
};

function NewsletterCard({ stacked = false }: NewsletterCardProps) {
  return (
    <a href={social.newsletter} target="_blank" rel="noopener noreferrer" className="group block h-full" aria-label="Unknown Arts newsletter" data-stacked={stacked || undefined}>
      <article className="h-full overflow-hidden rounded-xl border border-border bg-card transition-all duration-300 group-hover:-translate-y-0.5 group-hover:shadow-md group-hover:shadow-black/5 dark:group-hover:shadow-black/20">
        <div className="newsletter-paper relative h-full min-h-[260px] w-full overflow-hidden bg-card">
          <img src={collageCutout} alt="" width={1232} height={928} className="newsletter-collage pointer-events-none absolute max-w-none transition-transform duration-300 group-hover:scale-[1.03]" />
          <div className="pointer-events-none absolute top-6 left-6 text-[#b38b6d] dark:text-[#f7ccab]">
            <UAMark color="currentColor" height={24} />
          </div>
          <div className="newsletter-text pointer-events-none absolute right-6 bottom-6 left-6">
            <p className="text-2xl leading-none font-medium tracking-tight text-foreground sm:text-[1.75rem] dark:text-[#ede9e3]">Unknown Arts</p>
            <p className="mt-3 text-sm leading-relaxed text-pretty text-muted-foreground dark:text-[#ede9e3]/70">Essays on how design, craft and building are changing with AI.</p>
            <p className="mt-2 font-mono text-xs text-muted-foreground/80 dark:text-[#ede9e3]/55">200+ published · 7,700+ readers</p>
          </div>
        </div>
      </article>
    </a>
  );
}

export { NewsletterCard, type NewsletterCardProps };

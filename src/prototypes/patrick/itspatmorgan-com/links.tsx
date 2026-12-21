/** @studio-id mn68egtppf8j2ae0 */
import { ContactLinks } from '@/systems/website/components/contact-links';
import { LinkCard, LinkList } from '@/systems/website/components/link-card';
import { NewsletterCard } from '@/systems/website/components/newsletter-card';
import favicon from './assets/site/brand/favicon.svg';
import { SiteLink } from '@/systems/website/components/site-shell';
import { Shell } from './_components/Shell';
import { profileAvatar } from './_data/images';
import { caseStudyRows, designStudio, essayRows, linksPage, moreRows, watchAndListen, workCard } from './_data/links';
import styles from './_components/links.module.css';

// Recreates itspatmorgan.com/links (src/pages/links.astro): where the LinkedIn and X bios point. It reads as a link-in-bio page, not
// a page of the site: no sidebar, one centered phone-width column, a profile, then sections that each lead with at most one large
// image card and up to two smaller links, Design Studio first.
const heading = 'mb-2.5 mt-9 px-1 text-sm font-medium text-muted-foreground';

export default function Links() {
  return (
    <Shell bare>
      <main className={`${styles.page} relative isolate min-h-dvh overflow-hidden`}>
        <div className="mx-auto flex w-full max-w-md flex-col px-5 pt-14 pb-12 sm:pt-20 sm:pb-16">
          <header className="flex flex-col items-center text-center">
            <img src={profileAvatar} alt="Patrick Morgan" width={600} height={600} className="size-24 rounded-full object-cover shadow-lg ring-4 shadow-black/10 ring-background dark:shadow-black/40" />
            <h1 className="mt-5 text-2xl font-medium tracking-tight">{linksPage.name}</h1>
            <p className="mt-2 max-w-[22rem] text-[15px] leading-relaxed text-muted-foreground">
              {linksPage.beats.map((beat, i) => (
                <span key={beat}>
                  {i > 0 && ' '}
                  <span className="inline-block">{beat}</span>
                </span>
              ))}
            </p>
            <ContactLinks iconsOnly className="mt-3 justify-center" />
          </header>

          <section className="mt-8 flex flex-col gap-3" aria-label="Design Studio">
            <LinkCard {...designStudio.card} featured />
            <LinkList rows={designStudio.rows} />
          </section>

          <h2 className={heading}>Writing</h2>
          <section className="flex flex-col gap-3">
            <NewsletterCard stacked />
            <LinkList rows={essayRows} />
          </section>

          <h2 className={heading}>Watch and listen</h2>
          <section className="flex flex-col gap-3">
            <LinkCard {...watchAndListen.card} />
            <LinkList rows={watchAndListen.rows} />
          </section>

          <h2 className={heading}>Work</h2>
          <section className="flex flex-col gap-3">
            <LinkCard {...workCard} />
            <LinkList rows={caseStudyRows} />
          </section>

          <h2 className={heading}>More</h2>
          <LinkList rows={moreRows} />

          <SiteLink href="/" className="mx-auto mt-10 inline-flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground" aria-label="itspatmorgan.com home">
            <img src={favicon} alt="" width={20} height={20} className="size-5 rounded-[5px]" />
            <span className="font-mono text-xs">itspatmorgan.com</span>
          </SiteLink>
        </div>
      </main>
    </Shell>
  );
}

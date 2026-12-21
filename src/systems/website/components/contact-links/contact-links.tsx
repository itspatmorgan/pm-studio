import { HugeiconsIcon, Mail01Icon } from '../../libraries/icons';
import { social } from '../site-shell';
import { cn } from 'cn';

// How to reach Patrick, ported from itspatmorgan.com's src/components/ContactLinks.astro: Home closes with these and the Links page
// opens with them. LinkedIn and X use the same brand marks as the sidebar.

const email = 'pm@itspatmorgan.com';
const contactLinks = [
  { label: 'Email', href: `mailto:${email}`, path: null },
  { label: 'LinkedIn', href: social.linkedin, path: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z' },
  { label: 'X', href: social.x, path: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z' },
];

type ContactLinksProps = {
  className?: string;
  /** Icons alone, each named for assistive technology, as the Links page shows them. */
  iconsOnly?: boolean;
};

function ContactLinks({ className, iconsOnly = false }: ContactLinksProps) {
  return (
    <div className={cn('flex flex-wrap items-center text-sm', iconsOnly ? 'gap-2' : 'gap-x-8 gap-y-3', className)}>
      {contactLinks.map(link => (
        <a
          key={link.label}
          href={link.href}
          {...(link.path ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          aria-label={iconsOnly ? link.label : undefined}
          className={cn('inline-flex items-center text-muted-foreground transition-colors hover:text-foreground', iconsOnly ? 'size-10 justify-center rounded-full hover:bg-foreground/5' : 'gap-2')}
        >
          {link.path ? (
            <svg className={cn('shrink-0', iconsOnly ? 'size-[18px]' : 'size-4')} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d={link.path} />
            </svg>
          ) : (
            <HugeiconsIcon icon={Mail01Icon} size={iconsOnly ? 20 : 16} strokeWidth={1.75} className="shrink-0" />
          )}
          {!iconsOnly && link.label}
        </a>
      ))}
    </div>
  );
}

export { ContactLinks, type ContactLinksProps };

/** @studio-id 8kee0r2cha41r7m1 */
import type { ReactNode } from 'react';
import { Item, wide } from '@/systems/paper/components/section';
import { nameLink, Out, serif, statement } from '@/systems/paper/components/type';
import { ENGINE, PAPER, REPOSITORY } from './_data/site';
import { Site } from './_components/site';

// What this site is made of. It keeps the live colophon's shape, and says what's true of this one.

const out = { target: '_blank', rel: 'noopener noreferrer' } as const;

const parts: { name: string; rows: { name: string; href?: string; text: ReactNode }[] }[] = [
  {
    name: 'Type',
    rows: [
      { name: 'Newsreader', href: 'https://fonts.google.com/specimen/Newsreader', text: 'Titles, names and captions. Drawn by Production Type for reading on screens.' },
      { name: 'Geist', href: 'https://vercel.com/font', text: 'Body text and the interface. From Vercel.' },
    ],
  },
  {
    name: 'Drawings',
    rows: [
      { name: 'Ovid’s Metamorphoses', text: 'Unknown Arts takes its name from a line in Book VIII. The feathers, wings and labyrinth come from the story around it, of Daedalus and Icarus.' },
      { name: 'Canvas and SVG', text: 'Every drawing is made in code as you visit, so it can move, follow your pointer and change with light and dark mode.' },
      { name: 'Pattern Engine', href: ENGINE, text: 'Generates the artwork for each essay. I designed and built it.' },
    ],
  },
  {
    name: 'Stack',
    rows: [
      { name: 'Design Studio', href: REPOSITORY, text: 'The environment I designed and built this site in. I made it too, and it’s open source.' },
      { name: 'Paper', href: PAPER, text: 'The design system I made for this site, with every component and drawing in it open to look through.' },
      { name: 'React', href: 'https://react.dev/', text: 'Every page, and the parts of it you can use.' },
      { name: 'Tailwind CSS v4', href: 'https://tailwindcss.com/', text: 'Styling. Two inks on two paper stocks, each with a light and a dark value.' },
      { name: 'Base UI', href: 'https://base-ui.com/', text: 'Focus and keyboard behavior for dialogs. It comes without a look, so the look is Paper’s.' },
      { name: 'Hugeicons', href: 'https://hugeicons.com/', text: 'The few icons there are.' },
      { name: 'Vite', href: 'https://vite.dev/', text: 'Development server and build.' },
    ],
  },
  {
    name: 'AI agents',
    rows: [
      { name: 'Claude Code', href: 'https://claude.ai/code', text: 'AI coding agent for interactive sessions, where I design and build features collaboratively.' },
    ],
  },
  {
    name: 'Infrastructure',
    rows: [
      { name: 'Cloudflare Workers', href: 'https://workers.cloudflare.com/', text: 'Static hosting, with a preview link for every pull request.' },
      { name: 'GitHub Actions', href: 'https://github.com/features/actions', text: <>Automated deployment on push to <code>main</code>.</> },
    ],
  },
];

export default function Colophon() {
  return (
    <Site in="colophon">
      <header className={`${wide} pt-(--section)`}>
        <h1 className={`${statement} [text-box:trim-start_cap_alphabetic] -ml-[0.03em] text-[3.25rem] leading-[1.05] md:text-[clamp(4rem,6.6vw,6rem)]`}>Colophon</h1>
        <p className="mt-4 max-w-[52ch] text-[17px] leading-relaxed text-pretty md:mt-5">
          What this site is made of and how it gets built.
        </p>
      </header>
      {parts.map((part, i) => (
        <Item
          key={part.name}
          first={i === 0}
          name={part.name}
          figure={
            <dl className="border-b border-foreground/20">
              {part.rows.map(row => (
                <div key={row.name} className="grid gap-x-5 gap-y-2 border-t border-foreground/20 py-5 sm:grid-cols-[13rem_minmax(0,1fr)] sm:items-baseline">
                  <dt className={`${serif} text-[1.25rem] leading-[1.2]`}>{row.href ? <a href={row.href} {...out} className="group inline-flex items-center gap-1.5"><span className={nameLink}>{row.name}</span> <Out className="text-muted-foreground" /></a> : row.name}</dt>
                  <dd className="text-[15px] leading-relaxed text-pretty text-muted-foreground">{row.text}</dd>
                </div>
              ))}
            </dl>
          }
        />
      ))}
    </Site>
  );
}

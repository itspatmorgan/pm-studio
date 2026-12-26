/** @studio-id 8kee0r2cha41r7m1 */
import type { ReactNode } from 'react';
import { Link } from '@module/prototypes';
import { PageTitle } from '@/systems/uads/components/page-title';
import { Item, wide } from '@/systems/uads/components/section';
import { body, listed, nameLink, Out } from '@/systems/uads/components/type';
import { ENGINE, UADS } from '../_data/site';
import { Site } from '../_components/site';

// What this site is made of. It keeps the live colophon's shape, and says what's true of this one.

const out = { target: '_blank', rel: 'noopener noreferrer' } as const;

const parts: { name: string; rows: { name: string; href?: string; /** Another page of this site. */ to?: string; text: ReactNode }[] }[] = [
  {
    name: 'Design',
    rows: [
      { name: 'Design Studio', to: 'design-studio', text: 'Every page here was designed in it, and so were the projects. I designed and built it too, and it’s open source.' },
      { name: 'UADS', href: UADS, text: 'The Unknown Arts Design System, which I made for this site, with every component and drawing in it open to look through.' },
    ],
  },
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
      { name: 'Canvas and SVG', text: 'Every drawing is made in code as you visit, so it can move, follow your pointer and change with light and dark mode.' },
      { name: 'Pattern Engine', href: ENGINE, text: 'Generates the artwork for each essay. I designed and built it.' },
    ],
  },
  {
    name: 'Video',
    rows: [
      { name: 'HyperFrames', href: 'https://hyperframes.heygen.com', text: 'Edits the recordings of my work, made in Design Studio, into finished videos.' },
    ],
  },
  {
    name: 'Stack',
    rows: [
      { name: 'Astro', href: 'https://astro.build/', text: 'Builds every page to plain HTML ahead of time, with JavaScript only where there’s something to use.' },
      { name: 'React', href: 'https://react.dev/', text: 'The parts of a page you can use, and the drawings that move.' },
      { name: 'Tailwind CSS v4', href: 'https://tailwindcss.com/', text: 'Styling. Two inks on two paper stocks, each with a light and a dark value.' },
      { name: 'Base UI', href: 'https://base-ui.com/', text: 'Focus and keyboard behavior for popovers and tooltips. It comes without a look, so the look is UADS’s.' },
      { name: 'Hugeicons', href: 'https://hugeicons.com/', text: 'The few icons there are.' },
    ],
  },
  {
    name: 'AI agents',
    rows: [
      { name: 'Claude Code', href: 'https://claude.ai/code', text: 'The agent I design and build with most, in Design Studio and here, a feature at a time.' },
      { name: 'Codex', href: 'https://openai.com/codex/', text: 'OpenAI’s agent, which I also design and build with.' },
      { name: 'Google Antigravity', href: 'https://antigravity.google/', text: 'Google’s agent, which I use too.' },
    ],
  },
  {
    name: 'Infrastructure',
    rows: [
      { name: 'Cloudflare Workers', href: 'https://workers.cloudflare.com/', text: 'Hosts the site’s pages, with a preview of every pull request at its own address.' },
      { name: 'Cloudflare R2', href: 'https://www.cloudflare.com/developer-platform/products/r2/', text: 'Videos and large pictures, kept out of the code and served from media.itspatmorgan.com.' },
      { name: 'GitHub Actions', href: 'https://github.com/features/actions', text: <>Checks every change, builds the site and deploys it on a push to <code>main</code>.</> },
    ],
  },
];

export default function Colophon() {
  return (
    <Site in="colophon">
      <div className={wide}><PageTitle title="Colophon">What this site is made of and how it gets built.</PageTitle></div>
      {parts.map((part, i) => (
        <Item
          key={part.name}
          first={i === 0 && 'page'}
          name={part.name}
          figure={
            <dl className="border-b border-(--line)">
              {part.rows.map(row => (
                <div key={row.name} className="grid gap-x-5 gap-y-2 border-t border-(--line) py-5 sm:grid-cols-[13rem_minmax(0,1fr)] sm:items-baseline">
                  <dt className={listed}>{row.to ? <Link to={row.to} className={nameLink}>{row.name}</Link> : row.href ? <a href={row.href} {...out} className="group inline-flex items-center gap-1.5"><span className={nameLink}>{row.name}</span> <Out className="text-muted-foreground" /></a> : row.name}</dt>
                  <dd className={body}>{row.text}</dd>
                </div>
              ))}
            </dl>
          }
        />
      ))}
    </Site>
  );
}

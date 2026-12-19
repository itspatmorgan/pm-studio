/** @studio-id 8kee0r2cha41r7m1 */
import type { ReactNode } from 'react';
import { Item, wide } from '@/systems/paper/components/section';
import { link, nameLink, Out, serif, statement } from '@/systems/paper/components/type';
import { SITE } from './_data/site';
import { Site } from './_components/site';

// The colophon, as itspatmorgan.com/colophon has it, word for word.

const out = { target: '_blank', rel: 'noopener noreferrer' } as const;
const geist = (type: string, name: string) => <a href={`https://vercel.com/font${type}`} {...out} className={link}>{name}</a>;

const parts: { name: string; rows: { name: string; href: string; text: ReactNode }[] }[] = [
  {
    name: 'Stack',
    rows: [
      { name: 'Astro v7', href: 'https://astro.build/', text: 'Framework. Ships zero JS by default; content collections enforce schema-validated frontmatter at build time.' },
      { name: 'Tailwind CSS v4', href: 'https://tailwindcss.com/', text: 'Styling. CSS custom properties for theming; OKLCH color tokens for perceptually-uniform light and dark palettes.' },
      { name: 'shadcn/ui', href: 'https://ui.shadcn.com/', text: 'Component library. Base-nova style, built on Radix UI primitives. Themed to match the site’s warm, minimal aesthetic.' },
      { name: 'React', href: 'https://react.dev/', text: 'Used only where interactivity requires it — the theme toggle, the generative art surfaces, and the local time widget in the footer.' },
      { name: 'Geist', href: 'https://vercel.com/font', text: <>{geist('', 'Sans')} for body, {geist('?type=mono', 'Mono')} for labels and code, {geist('?type=pixel', 'Pixel')} for the hero animation. All from Vercel.</> },
    ],
  },
  {
    name: 'AI agents',
    rows: [
      { name: 'Claude Code', href: 'https://claude.ai/code', text: 'AI coding agent for interactive sessions — designing and building features collaboratively in the terminal.' },
      { name: 'OpenAI Codex', href: 'https://openai.com/codex', text: 'AI coding agent for autonomous background tasks — running longer agentic loops without occupying a terminal session.' },
    ],
  },
  {
    name: 'Infrastructure',
    rows: [
      { name: 'Cloudflare Workers', href: 'https://workers.cloudflare.com/', text: 'Static hosting, with a preview link for every pull request.' },
      { name: 'GitHub Actions', href: 'https://github.com/features/actions', text: <>Automated deployment on push to <code>main</code>.</> },
      { name: 'GitHub Issues', href: 'https://github.com/features/issues', text: 'Task tracking. Every enhancement starts as an issue, gets a plan, ships on a feature branch, and merges via PR.' },
    ],
  },
];

export default function Colophon() {
  return (
    <Site in="colophon">
      <header className={`${wide} pt-10 md:pt-14`}>
        <h1 className={`${statement} -ml-[0.03em] text-[3.25rem] leading-[1.05] md:text-[clamp(4rem,6.6vw,6rem)]`}>Colophon</h1>
        <p className="mt-4 max-w-[52ch] text-[17px] leading-relaxed text-pretty md:mt-5">
          What this site is made of and how it gets built. The full story is in <a href={`${SITE}/writing/how-i-rebuilt-my-portfolio-with-claude-code`} className={link}>How I Rebuilt My Portfolio With Claude Code</a>.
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
                  <dt className={`${serif} text-[1.25rem] leading-[1.2]`}><a href={row.href} {...out} className="group inline-flex items-center gap-1.5"><span className={nameLink}>{row.name}</span> <Out className="text-muted-foreground" /></a></dt>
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

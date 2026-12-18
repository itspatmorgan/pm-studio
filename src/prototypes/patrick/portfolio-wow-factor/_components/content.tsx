import { Logo } from '@/systems/website/components/logo';
import { social } from '@/systems/website/components/site-shell';
import './fonts';

// Real copy from itspatmorgan.com (src/pages/index.astro and src/content/projects), so each exploration reads as the site would.
export const hero = {
  headlineLead: 'Patrick is a designer',
  headlineTail: 'who builds.',
  intro: "I've been a strategist, developer, designer, and writer — sometimes all at once. The through line is my compulsion to turn ideas into useful, well-crafted things.",
};

export const work = [
  {
    slug: 'sublime-agents',
    title: 'Giving a security agent the right amount of control',
    summary: 'Designed an AI agent that writes detection rules, and gives security teams control over its autonomy.',
    company: 'Sublime Security',
  },
  {
    slug: 'query-language',
    title: 'Making a complex query language approachable',
    summary: 'Designed a visual query builder that taught a complex query language as customers used it.',
    company: 'Sublime Security',
  },
  {
    slug: 'design-studio',
    title: 'Building a design environment for people and agents',
    summary: "Designed and built the environment where Sublime's product team and their agents prototype together, then open-sourced it.",
    company: 'Design Studio',
  },
  {
    slug: 'expansion',
    title: 'Expanding a security platform for a new use case',
    summary: 'Shaped how a new SKU came to market by extending the platform, not rebuilding it.',
    company: 'Sublime Security',
  },
] as const;

export const inlineLink = 'text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-accent';

/** The current-work sentence, with its links set inside it. */
export function CurrentWork() {
  return (
    <>
      Right now, I'm designing agentic email security at{' '}
      <a href="https://sublime.security" target="_blank" rel="noopener noreferrer" className={inlineLink}>Sublime</a>, writing my newsletter{' '}
      <a href={social.newsletter} target="_blank" rel="noopener noreferrer" className={inlineLink}>Unknown Arts</a>, and building{' '}
      <a href="https://itspatmorgan.com/design-studio" target="_blank" rel="noopener noreferrer" className={inlineLink}>Design Studio</a>, an open-source prototyping environment.
    </>
  );
}

/** A masthead without the app sidebar: the mark and name on the left, three places on the right. */
export function Masthead({ inverse = false }: { inverse?: boolean }) {
  const tone = inverse ? 'text-[#f4efe4]' : 'text-foreground';
  return (
    <header className={`relative z-10 mx-auto flex w-full max-w-[1136px] items-center justify-between px-6 py-5 sm:px-8 lg:px-14 ${tone}`}>
      <a href="https://itspatmorgan.com" className="flex items-center gap-2.5 text-sm font-medium">
        <Logo className="size-7" />
        Patrick Morgan
      </a>
      <nav aria-label="Main" className={`flex items-center gap-5 text-sm ${inverse ? 'text-[#f4efe4]/75' : 'text-muted-foreground'}`}>
        <a href="https://itspatmorgan.com/work" className="transition-colors hover:text-current">Work</a>
        <a href="https://itspatmorgan.com/writing" className="transition-colors hover:text-current">Writing</a>
        <a href="https://itspatmorgan.com/about" className="transition-colors hover:text-current">About</a>
      </nav>
    </header>
  );
}

/** Four Unknown Arts essays and the Pattern Engine art the site draws for each (src/content/writing frontmatter `visual`). */
export const essays = [
  {
    id: '50-principles-of-unknown-arts',
    title: '50 Principles of Unknown Arts',
    description: 'A compass for creative builders navigating the frontier of technology and creativity.',
    publishedDate: '2025-03-30',
    url: 'https://www.unknownarts.com/p/50-principles-of-unknown-arts',
    visual: { pattern: 'ridgelines', seed: 246 },
  },
  {
    id: '8-design-breakthroughs-defining-ais-future',
    title: "8 Design Breakthroughs Defining AI's Future",
    description: 'How key interface decisions are shaping the next era of human-computer interaction',
    publishedDate: '2025-02-02',
    url: 'https://www.unknownarts.com/p/8-design-breakthroughs-defining-ais',
    visual: { pattern: 'subdivision', seed: 676 },
  },
  {
    id: 'surviving-the-taste-gap',
    title: 'Surviving the Taste Gap',
    description: 'Learning to coexist with the tension between your taste and skills.',
    publishedDate: '2024-03-24',
    url: 'https://www.unknownarts.com/p/surviving-the-taste-gap',
    visual: { pattern: 'streamlines', seed: 476 },
  },
] as const;

/** The newsletter's own line and numbers, as the site's homepage card shows them. */
export const newsletter = {
  name: 'Unknown Arts',
  line: 'Essays on how design, craft and building are changing with AI.',
  stats: '200+ published · 7,700+ readers',
};

export const closing = "Let's craft a better future, together.";
export const studioUrl = 'https://studio.itspatmorgan.com';

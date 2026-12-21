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
    company: 'JupiterOne',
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
    company: 'Signal Sciences / Fastly',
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

/** Unknown Arts essays and the Pattern Engine art the site draws for each (src/content/writing frontmatter `visual`). */
export const essays = {
  pathless: {
    title: 'My Pathless Path Into Technology, Design and Beyond',
    description: "How a liberal arts kid becomes a brand strategist, an engineer, a designer and whatever's next",
    publishedDate: '2023-04-17',
    url: 'https://www.unknownarts.com/p/my-pathless-path-into-technology',
    visual: { pattern: 'ridgelines', seed: 801 },
  },
  nextChapter: {
    title: 'The Next Chapter - Introducing Unknown Arts',
    description: "Retiring 'Better by Design' and revealing the mission driving this evolution.",
    publishedDate: '2024-09-15',
    url: 'https://www.unknownarts.com/p/the-next-chapter-introducing-unknown',
    visual: { pattern: 'streamlines', seed: 806 },
  },
  principles: {
    title: '50 Principles of Unknown Arts',
    description: 'A compass for creative builders navigating the frontier of technology and creativity.',
    publishedDate: '2025-03-30',
    url: 'https://www.unknownarts.com/p/50-principles-of-unknown-arts',
    visual: { pattern: 'ridgelines', seed: 246 },
  },
  tasteGap: {
    title: 'Surviving the Taste Gap',
    description: 'Learning to coexist with the tension between your taste and skills.',
    publishedDate: '2024-03-24',
    url: 'https://www.unknownarts.com/p/surviving-the-taste-gap',
    visual: { pattern: 'streamlines', seed: 476 },
  },
} as const;

/** Where each case study sits in the career, from the site's Work page (src/data/experience.ts). */
export const workYears: Record<(typeof work)[number]['slug'], string> = {
  'sublime-agents': '2025–Now',
  'query-language': '2022–2023',
  'design-studio': '2025–Now',
  expansion: '2019–2021',
};

/** The path, from the site's About and Work pages. */
export const about = {
  lead: "I'm a liberal arts kid who found his way through music, theater, advertising, code, design, writing, and a long-running fascination with making things.",
  turns:
    "Since then, my life has been less of a straight line and more of a series of intuitive turns. I went into advertising because I was curious about creativity and business. I left it because I wanted to be closer to building things. I learned to code because I wanted a practical craft that could open doors. I moved into design because I cared more about the outcome than how it was built.",
  rooms: 'From the outside, that might look like a bunch of pivots. From the inside, it felt more like following the energy from one room to the next.',
  now: 'These days, I live in Los Angeles. I design software, write about creativity and technology, and keep trying to build a life where the different parts of me get to talk to each other.',
  daedalus:
    "The name comes from the ancient story of Daedalus, who used his creativity to invent a way out of the labyrinth. I like that image because it feels close to the work I'm trying to do: looking for paths through today's creative maze and paying attention to what those paths reveal about the future.",
};

/** The roles, newest first (src/data/experience.ts), with each one's first sentence. */
export const roles = [
  { company: 'Sublime Security', role: 'Staff Product Designer', years: '2025–Now', line: 'Sublime makes agentic email security.' },
  { company: 'JupiterOne', role: 'Lead Product Designer', years: '2022–2023', line: 'JupiterOne helps security teams search everything in their cloud.' },
  { company: 'Signal Sciences / Fastly', role: 'Senior Product Designer', years: '2019–2021', line: 'Signal Sciences, bought by Fastly in 2020, protects websites and APIs from attacks.' },
  { company: 'Tenable', role: 'Product Designer', years: '2017–2018', line: 'Tenable helps companies measure their exposure to cyber attacks.' },
  { company: 'American Express', role: 'Design Engineer', years: '2013–2016', line: 'At American Express, I worked on the Serve platform, which powered three products: Amex Serve, Walmart Bluebird and Target REDcard.' },
  { company: 'Leo Burnett', role: 'Brand Strategist', years: '2012–2013', line: "At the ad agency Leo Burnett, I wrote brand strategy for Allstate, MillerCoors and Sprint, grounded in consumer research." },
];

/** Ovid, Metamorphoses VIII.188: Daedalus turns to the craft that will get him out. */
export const epigraph = {
  latin: 'Et ignotas animum dimittit in artes, naturamque novat.',
  english: 'He sets his mind to unknown arts, and alters nature.',
  source: 'Ovid, Metamorphoses VIII.188',
};

/** Conversations and features, as the site's Community page lists them. */
export const features = [
  { title: 'Dive Club interview', sub: 'Podcast · Aug 2026', href: 'https://www.youtube.com/watch?v=628c4YuxAEM', image: 'https://i.ytimg.com/vi/628c4YuxAEM/maxresdefault.jpg', alt: 'Dive Club episode cover: building an agent-agnostic prototyping platform' },
  { title: 'Maven Lightning Lesson', sub: 'With Xinran Ma · 600+ registered', href: 'https://maven.com/p/0e87f2/build-your-own-ai-design-sandbox', image: 'https://d2426xcxuh3ht5.cloudfront.net/f9OPHTgQSIKMI3CQ7KfX_Duo%20Instructor%20-%20theme%20a.jpg', alt: 'Maven lesson cover: Build your own AI design sandbox, with Patrick Morgan and Xinran Ma' },
  { title: 'Design with AI article', sub: 'By Xinran Ma · Oct 2026', href: 'https://designwithai.substack.com/p/design-studio', image: 'https://substackcdn.com/image/fetch/$s_!U9Xk!,w_1200,h_675,c_fill,f_jpg,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F486da4eb-32cf-4981-92f0-3a13033f8f53_1350x1080.jpeg', alt: "Cover of Xinran Ma's Design with AI article on Design Studio" },
];

/** The newsletter's own line and numbers, as the site's homepage card shows them. */
export const newsletter = {
  name: 'Unknown Arts',
  line: 'Essays on how design, craft and building are changing with AI.',
  stats: '200+ published · 7,700+ readers',
};

export const closing = "Let's craft a better future, together.";
export const studioUrl = 'https://studio.itspatmorgan.com';

// The writing the homepage features, newest first, each with the art the Pattern Engine draws for it.
export const featured = [
  { slug: 'build-a-design-os', title: 'Build a Design OS', date: 'Aug 2026', pattern: 'subdivision', seed: 915 },
  { slug: 'ai-needs-a-plan', title: 'AI Needs a Plan', date: 'Jun 2026', pattern: 'sphere', seed: 997 },
  { slug: 'turn-your-portfolio-into-a-laboratory', title: 'Turn Your Portfolio Into a Laboratory', date: 'May 2026', pattern: 'subdivision', seed: 481 },
  { slug: 'how-i-rebuilt-my-portfolio-with-claude-code', title: 'How I Rebuilt My Portfolio With Claude Code', date: 'May 2026', pattern: 'attractor-3d', seed: 218 },
  { slug: 'prototype-code-is-not-production-code-and-thats-okay', title: 'Prototype Code Is Not Production Code', date: 'Mar 2026', pattern: 'iso-cells', seed: 809 },
  { slug: 'your-instructions-now-run-like-code', title: 'Your Instructions Now Run Like Code', date: 'Feb 2026', pattern: 'attractor', seed: 900 },
  { slug: 'curate-your-context', title: 'Curate Your Context', date: 'Feb 2026', pattern: 'planet', seed: 76 },
  { slug: 'the-rhythm-of-creative-progress', title: 'The Rhythm of Creative Progress', date: 'Nov 2025', pattern: 'cracks', seed: 297 },
] as const;

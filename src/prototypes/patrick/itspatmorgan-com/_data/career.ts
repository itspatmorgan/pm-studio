// His career as itspatmorgan.com/work tells it (src/data/experience.ts and src/pages/work/index.astro, checked 2026-12-19), word for word,
// but for American Express, which he corrected to 2014.
export type Role = { company: string; url?: string; role: string; dateRange: string; summary?: string; projects?: string[] };

/** What he did at each, in a line, for Work's ledger: his story, from each summary above. */
export const overviews: Record<string, string> = {
  'Sublime Security': 'I design Sublime’s AI agents, which triage threats and write detections, and I built Design Studio, the tool its product team prototypes in.',
  JupiterOne: 'I led design, made the query language approachable to new customers, and helped roll out a new design system.',
  'Signal Sciences / Fastly': 'I designed how customers write firewall rules, set rate limits and stop bots.',
  Tenable: 'I designed the reporting: the dashboards and reports customers used to understand their risk.',
  'American Express': 'I led prototyping in code and delivered the front end of Serve, the platform behind Amex Serve, Walmart Bluebird and Target REDcard.',
  'Leo Burnett': 'I wrote brand strategy for Allstate, MillerCoors and Sprint, grounded in consumer research.',
};

export const roles: Role[] = [
  {
    company: 'Sublime Security',
    url: 'https://sublime.security',
    role: 'Staff Product Designer',
    dateRange: '2025 – Now',
    summary:
      'Sublime makes agentic email security. I joined as its first individual contributor product designer, and my focus is its AI agents, which triage threats and write new detections. I also built Design Studio, the tool the product team uses to prototype.',
    projects: ['sublime-agents', 'design-studio'],
  },
  {
    company: 'JupiterOne',
    url: 'https://www.jupiterone.com',
    role: 'Lead Product Designer',
    dateRange: '2022 – 2023',
    summary:
      "JupiterOne helps security teams search everything in their cloud. As lead designer, I made its query language approachable, cutting a new customer’s time to their first saved query from 21 days to 1, and helped roll out a new design system.",
    projects: ['query-language'],
  },
  {
    company: 'Signal Sciences / Fastly',
    url: 'https://www.fastly.com',
    role: 'Senior Product Designer',
    dateRange: '2019 – 2021',
    summary:
      'Signal Sciences, bought by Fastly in 2020, protects websites and APIs from attacks. I designed how customers write firewall rules, set rate limits and stop bots.',
    projects: ['expansion'],
  },
  {
    company: 'Tenable',
    url: 'https://www.tenable.com',
    role: 'Product Designer',
    dateRange: '2017 – 2018',
    summary:
      'Tenable helps companies measure their exposure to cyber attacks. I designed its reporting and data visualization: the dashboards and reports customers used to understand their risk.',
  },
  {
    company: 'American Express',
    url: 'https://www.americanexpress.com',
    role: 'Design Engineer',
    dateRange: '2014 – 2016',
    summary:
      "At American Express, I worked on the Serve platform, which powered three products: Amex Serve, Walmart Bluebird and Target REDcard. I led prototyping in code as part of the design process and delivered the platform’s front-end code.",
  },
  {
    company: 'Leo Burnett',
    url: 'https://leoburnett.com',
    role: 'Brand Strategist',
    dateRange: '2012 – 2013',
    summary:
      "At the ad agency Leo Burnett, I wrote brand strategy for Allstate, MillerCoors and Sprint, grounded in consumer research. It’s where I learned to start from the audience.",
  },
];

/** Each job in a glance, for the timeline on Home: its case study's result, or what he did there, from its summary. */
export const snapshots: Record<string, { slug?: 'sublime-agents' | 'query-language' | 'expansion'; note: string }> = {
  'Sublime Security': { slug: 'sublime-agents', note: 'A missed attack now gets a fix in under 2 hours, not days.' },
  JupiterOne: { slug: 'query-language', note: 'With a visual query builder, new customers ran their first query in 1 day, not 21.' },
  'Signal Sciences / Fastly': { slug: 'expansion', note: 'Ready-made bot defense, built on the firewall customers already had.' },
  Tenable: { note: 'I designed the dashboards and reports customers used to understand their risk.' },
  'American Express': { note: 'I led prototyping in code for Amex Serve, Walmart Bluebird and Target REDcard.' },
  'Leo Burnett': { note: 'I wrote brand strategy for Allstate, MillerCoors and Sprint, and learned to start from the audience.' },
};

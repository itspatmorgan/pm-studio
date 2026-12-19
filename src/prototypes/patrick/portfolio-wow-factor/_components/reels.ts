import type { ComponentType } from 'react';
import { createElement } from 'react';
import { AdeJobs, AutoAccepted, AutomationConfig, JobReview, MessageDetail } from '@/systems/website/components/sublime';
import { FigmaFlow, QueryNaturalLanguage, QuerySearchBlank, QuerySentence } from '@/systems/website/components/query-builder';
import { GalleryGrowth, Handoff, RulesMap, ScopeCheck, Workspace } from '@/systems/website/components/studio-case';

// One reel per work project: its whole case study, cut to about a minute. It opens on the brief, plays the case study's
// own scenes in order under their own headlines, and ends on the outcome. Every word comes from the site's case studies
// (src/content/projects); `ms` is how long each scene takes to make its point once.

export type Shot = { title: string; line: string; ms: number; Scene: ComponentType };
export type Project = {
  slug: string;
  /** The name on the Work section's index. */
  name: string;
  title: string;
  subline: string;
  brief: { when: string; role: string; team: string };
  outcome: string;
  /** The product's stylesheet namespace, for its scenes. */
  product: string;
  shots: Shot[];
};

export const OPEN_MS = 4200;

export const projects: Project[] = [
  {
    slug: 'sublime-agents',
    name: 'Sublime Security',
    title: 'Giving a security agent the right amount of control',
    subline: 'I lead design for ADÉ, Sublime’s agent that writes detection rules to address missed threats.',
    brief: { when: '2025 to now', role: 'Staff Product Designer', team: '1 PM, engineers, 2 designers' },
    outcome: 'New rule in under 2 hours, not days',
    product: 'sb',
    shots: [
      { title: 'Each missed threat needed a new rule', line: 'An engineer wrote and tested each rule by hand, so a fix took days or weeks.', ms: 8200, Scene: () => createElement(MessageDetail, { variant: 'gap' }) },
      { title: 'The agent writes rules that people can read and change', line: 'Other vendors update a central model. ADÉ writes a rule each team can read, edit and turn off.', ms: 7800, Scene: JobReview },
      { title: 'The agent starts where the team finds the threat', line: 'One click beside the verdict starts a job, and the job page shows each step ADÉ does.', ms: 10500, Scene: () => createElement(MessageDetail, { variant: 'handoff' }) },
      { title: 'Each rule shows what it would catch before it goes live', line: 'ADÉ runs each rule on the last 14 days of email and shows what it catches and wrongly blocks.', ms: 10400, Scene: AutoAccepted },
      { title: 'Each team decides how much the agent does alone', line: 'A team sets when ADÉ starts a job and the test score a rule needs to go live.', ms: 11700, Scene: AutomationConfig },
      { title: 'Missed threats now get a rule in under 2 hours', line: 'A fix that took an engineer days or weeks now arrives as a rule ready to accept.', ms: 5600, Scene: AdeJobs },
    ],
  },
  {
    slug: 'design-studio',
    name: 'Design Studio at Sublime',
    title: 'Building a design environment for people and agents',
    subline: 'Design Studio is an AI prototype sandbox for designers and product managers who build. I built it on my own for Sublime’s product team.',
    brief: { when: '2026 to now', role: 'Sole designer and builder', team: 'About 12 at Sublime' },
    outcome: 'Adopted team-wide',
    product: 'sc',
    shots: [
      { title: 'AI prototypes were isolated, and product code too heavy', line: 'Design Studio is the middle ground. It uses the product’s real components, but lives in its own repo.', ms: 8500, Scene: Workspace },
      { title: 'The whole product team designs in one place', line: 'About a dozen people have made hundreds of prototypes, with several more each week.', ms: 7000, Scene: GalleryGrowth },
      { title: 'Agents work from context and skills designed for the team', line: 'People build by asking coding agents. A deliberate suite of rules, product context and skills shapes what each agent knows and does.', ms: 7400, Scene: RulesMap },
      { title: 'No one can break anyone else’s work', line: 'Changes in a contributor’s scope approve themselves; anything shared gets a review.', ms: 8200, Scene: ScopeCheck },
      { title: 'Engineering builds from the prototype itself', line: 'The prototype’s folder is the handoff: its screens, its canvas and the notes that explain them.', ms: 9800, Scene: Handoff },
    ],
  },
  {
    slug: 'query-language',
    name: 'JupiterOne',
    title: 'Making a complex query language approachable',
    subline: 'I designed a visual query builder that taught J1QL as customers used it.',
    brief: { when: '2022, pre-ChatGPT', role: 'Lead Product Designer', team: 'Designer + engineer, 3 months' },
    outcome: 'First query in 1 day, not 21',
    product: '',
    shots: [
      { title: 'A blank box. No guidance.', line: 'Every question had to be written in J1QL, a proprietary graph query language. New customers didn’t know what to ask, or how.', ms: 7600, Scene: QuerySearchBlank },
      { title: 'I bet the language was worth teaching', line: 'The language was feature-rich but simple at its core. Getting the most out of the platform meant learning it.', ms: 9000, Scene: QuerySentence },
      { title: 'First, I showed people what they could ask', line: 'With our security team and customers, I organized hundreds of cyber asset types into categories anyone could browse.', ms: 8000, Scene: () => createElement(FigmaFlow, { sequence: 'select' }) },
      { title: 'Then, I showed them how to ask for it', line: 'They built the query visually, and every control mapped to a piece of the language.', ms: 11600, Scene: () => createElement(FigmaFlow, { sequence: 'filter' }) },
      { title: 'And I pushed toward full parity with the language', line: 'Even direction, written as << or >> in a query, became a control people could see and switch.', ms: 10000, Scene: () => createElement(FigmaFlow, { sequence: 'direction' }) },
      { title: 'Today, I’d start with natural language', line: 'I’d let people ask in plain language, translate it into a query, and teach the language through that translation.', ms: 11400, Scene: QueryNaturalLanguage },
    ],
  },
];

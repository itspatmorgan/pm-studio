import type { ComponentType } from 'react';
import { createElement } from 'react';
import { AdeJobs, AutoAccepted, AutomationConfig, JobReview, MessageDetail } from '@/systems/website/components/sublime';
import { FigmaFlow, QueryNaturalLanguage, QuerySearchBlank, QuerySentence } from '@/systems/website/components/query-builder';
import { GalleryGrowth, Handoff, RulesMap, ScopeCheck, Workspace } from '@/systems/website/components/studio-case';

// One reel per work project: its whole case study, cut to about a minute. It plays the case study's
// own scenes in order under their own headlines. Every word comes from the site's case studies
// (src/content/projects); `ms` is how long each scene takes to make its point once.

export type Shot = { title: string; ms: number; Scene: ComponentType };
export type Project = {
  slug: string;
  /** The name on the Work section's index. */
  name: string;
  title: string;
  role: string;
  /** What changed, said in a line and drawn to scale: one square for each hour, person or day. */
  result: { says: string; squares: number; filled: number; drawn: string };
  /** The product's stylesheet namespace, for its scenes. */
  product: string;
  shots: Shot[];
};

export const projects: Project[] = [
  {
    slug: 'sublime-agents',
    name: 'Sublime Security',
    title: 'Giving a security agent the right amount of control',
    role: 'Staff Product Designer, 2025 to now',
    result: { says: 'Under 2 hours to a new rule, not days', squares: 24, filled: 2, drawn: 'Two hours out of a day' },
    product: 'sb',
    shots: [
      { title: 'Each missed threat needed a new rule', ms: 8200, Scene: () => createElement(MessageDetail, { variant: 'gap' }) },
      { title: 'The agent writes rules that people can read and change', ms: 7800, Scene: JobReview },
      { title: 'The agent starts where the team finds the threat', ms: 10500, Scene: () => createElement(MessageDetail, { variant: 'handoff' }) },
      { title: 'Each rule shows what it would catch before it goes live', ms: 10400, Scene: AutoAccepted },
      { title: 'Each team decides how much the agent does alone', ms: 11700, Scene: AutomationConfig },
      { title: 'Missed threats now get a rule in under 2 hours', ms: 5600, Scene: AdeJobs },
    ],
  },
  {
    slug: 'design-studio',
    name: 'Design Studio at Sublime',
    title: 'Building a design environment for people and agents',
    role: 'Sole designer and builder, 2026 to now',
    result: { says: 'The whole team designs in it', squares: 12, filled: 12, drawn: 'About 12 people, all of them' },
    product: 'sc',
    shots: [
      { title: 'AI prototypes were isolated, and product code too heavy', ms: 8500, Scene: Workspace },
      { title: 'The whole product team designs in one place', ms: 7000, Scene: GalleryGrowth },
      { title: 'Agents work from context and skills designed for the team', ms: 7400, Scene: RulesMap },
      { title: 'No one can break anyone else’s work', ms: 8200, Scene: ScopeCheck },
      { title: 'Engineering builds from the prototype itself', ms: 9800, Scene: Handoff },
    ],
  },
  {
    slug: 'query-language',
    name: 'JupiterOne',
    title: 'Making a complex query language approachable',
    role: 'Lead Product Designer, 2022',
    result: { says: '1 day to a first query, not 21', squares: 21, filled: 1, drawn: 'One day of 21' },
    product: '',
    shots: [
      { title: 'A blank box. No guidance.', ms: 7600, Scene: QuerySearchBlank },
      { title: 'I bet the language was worth teaching', ms: 9000, Scene: QuerySentence },
      { title: 'First, I showed people what they could ask', ms: 8000, Scene: () => createElement(FigmaFlow, { sequence: 'select' }) },
      { title: 'Then, I showed them how to ask for it', ms: 11600, Scene: () => createElement(FigmaFlow, { sequence: 'filter' }) },
      { title: 'And I pushed toward full parity with the language', ms: 10000, Scene: () => createElement(FigmaFlow, { sequence: 'direction' }) },
      { title: 'Today, I’d start with natural language', ms: 11400, Scene: QueryNaturalLanguage },
    ],
  },
];

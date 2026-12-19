import type { ComponentType } from 'react';
import { createElement } from 'react';
import { StudioAsk, StudioHero, StudioSystems } from '@/systems/website/components/design-studio';
import { Dashboards, SignalChain, ThreePieces } from '@/systems/website/components/expansion';
import { FigmaFlow, QueryNaturalLanguage, QuerySentence } from '@/systems/website/components/query-builder';
import { GalleryGrowth, Handoff } from '@/systems/website/components/studio-case';
import { AutoAccepted, AutomationConfig, JobReview } from '@/systems/website/components/sublime';

// What the live figures tell: one step for each scene, with a line that says what it shows and how long it takes to make
// its point once. Each project opens on its own card from the site's Work page, then shows scenes of its case study.

export type Step = { say: string; ms: number; Scene: ComponentType };
export type Project = {
  slug: string;
  name: string;
  title: string;
  /** The product's stylesheet namespace, for its scenes. */
  product: string;
  /** What the project's card shows. */
  cover: string;
  steps: Step[];
};

// Sublime, then back through the years. Building Design Studio at Sublime is told in the Design Studio section.
export const projects: Project[] = [
  {
    slug: 'sublime-agents',
    name: 'Sublime Security',
    title: 'Giving a security agent the right amount of control',
    product: 'sb',
    cover: 'ADÉ is an agent that writes detection rules.',
    steps: [
      { say: 'People can read each rule it writes, and change it.', ms: 7800, Scene: JobReview },
      { say: 'Every rule shows what it would catch before it goes live.', ms: 10400, Scene: AutoAccepted },
      { say: 'Each team decides how much the agent does alone.', ms: 11700, Scene: AutomationConfig },
    ],
  },
  {
    slug: 'query-language',
    name: 'JupiterOne',
    title: 'Making a complex query language approachable',
    product: '',
    cover: 'A visual way to build a query.',
    steps: [
      { say: 'I bet the language itself was worth teaching.', ms: 9000, Scene: QuerySentence },
      { say: 'The builder showed people how to ask, one choice at a time.', ms: 11600, Scene: () => createElement(FigmaFlow, { sequence: 'filter' }) },
      { say: 'Today, I’d start with natural language.', ms: 11400, Scene: QueryNaturalLanguage },
    ],
  },
  {
    slug: 'expansion',
    name: 'Signal Sciences',
    title: 'Expanding a security platform for a new use case',
    product: 'xp',
    cover: 'Bot defense, built from the platform customers already had.',
    steps: [
      { say: 'We already had the pieces. Customers needed them connected.', ms: 8000, Scene: ThreePieces },
      { say: 'I paired ready-made detection with automatic response.', ms: 9000, Scene: SignalChain },
      { say: 'Dashboards made it easy to see the defense working.', ms: 9000, Scene: Dashboards },
    ],
  },
];

export const studio: Step[] = [
  { say: 'You ask your agent for a screen, a flow or a brief.', ms: 14000, Scene: StudioAsk },
  { say: 'It builds with your product’s own components.', ms: 12000, Scene: StudioSystems },
  { say: 'Screens, flows and notes stay together.', ms: 12000, Scene: StudioHero },
  { say: 'Everyone’s work is in one place.', ms: 12000, Scene: GalleryGrowth },
  { say: 'Engineers build from the prototype itself.', ms: 9800, Scene: Handoff },
];

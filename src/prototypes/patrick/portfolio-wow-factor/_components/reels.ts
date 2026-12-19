import type { ComponentType } from 'react';
import { createElement } from 'react';
import { AutoAccepted, AutomationConfig, JobReview } from '@/systems/website/components/sublime';
import { FigmaFlow, QueryNaturalLanguage, QuerySentence } from '@/systems/website/components/query-builder';
import { GalleryGrowth, Handoff, Workspace } from '@/systems/website/components/studio-case';

// One reel per work project: its thumbnail, then the three scenes of its case study that say the most without words.
// The case study has the rest. `ms` is how long each scene takes to make its point once.

export type Shot = { ms: number; Scene: ComponentType };
export type Project = {
  slug: string;
  name: string;
  title: string;
  /** The product's stylesheet namespace, for its scenes. */
  product: string;
  shots: Shot[];
};

export const projects: Project[] = [
  {
    slug: 'sublime-agents',
    name: 'Sublime Security',
    title: 'Giving a security agent the right amount of control',
    product: 'sb',
    shots: [
      { ms: 7800, Scene: JobReview },
      { ms: 10400, Scene: AutoAccepted },
      { ms: 11700, Scene: AutomationConfig },
    ],
  },
  {
    slug: 'design-studio',
    name: 'Design Studio at Sublime',
    title: 'Building a design environment for people and agents',
    product: 'sc',
    shots: [
      { ms: 7000, Scene: GalleryGrowth },
      { ms: 8500, Scene: Workspace },
      { ms: 9800, Scene: Handoff },
    ],
  },
  {
    slug: 'query-language',
    name: 'JupiterOne',
    title: 'Making a complex query language approachable',
    product: '',
    shots: [
      { ms: 9000, Scene: QuerySentence },
      { ms: 11600, Scene: () => createElement(FigmaFlow, { sequence: 'filter' }) },
      { ms: 11400, Scene: QueryNaturalLanguage },
    ],
  },
];

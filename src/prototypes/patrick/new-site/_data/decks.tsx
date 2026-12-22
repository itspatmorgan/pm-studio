import type { ReactNode } from 'react';
import { AgentFlow, Dashboards, HeroBotSignals, Kits, RuleEditor, SignalChain, ThreePieces } from '@/systems/uads/components/expansion';
import { DaysSaved, FigmaFlow, QueryBuilderDemo, QueryNaturalLanguage, QuerySearchBlank, QuerySentence } from '@/systems/uads/components/query-builder';
import { GalleryGrowth, Handoff, OpenStudio, RulesMap, ScopeCheck, StudioRange, Workspace } from '@/systems/uads/components/studio-case';
import { AdeJobs, AutoAccepted, AutomationConfig, HeroRule, JobReview, MessageDetail } from '@/systems/uads/components/sublime';
import { Product } from '@/systems/uads/components/work-card';
import { caseStudies } from './case-studies';

/** Each case study's product at work: its hero, then the demo for each of its points, by the point's id in its copy. Its page and
 *  Work's strip both draw from here, so the two show the same thing. A point with no demo of the product (the press, the timeline)
 *  isn't here, and its page sets it on its own. */
export const decks = {
  'sublime-agents': {
    product: 'sb',
    hero: <HeroRule />,
    demos: { problem: <MessageDetail variant="gap" />, bet: <JobReview />, handoff: <MessageDetail variant="handoff" />, evidence: <AutoAccepted />, limits: <AutomationConfig />, outcome: <AdeJobs /> },
  },
  'query-language': {
    product: undefined,
    hero: <QueryBuilderDemo />,
    demos: { problem: <QuerySearchBlank />, insight: <QuerySentence />, explore: <FigmaFlow sequence="select" />, filtering: <FigmaFlow sequence="filter" />, relationships: <FigmaFlow sequence="direction" />, outcome: <DaysSaved />, today: <QueryNaturalLanguage /> },
  },
  'design-studio': {
    product: 'sc',
    hero: <Workspace />,
    demos: { bet: <StudioRange />, adoption: <GalleryGrowth />, agents: <RulesMap />, scope: <ScopeCheck />, handoff: <Handoff />, rebuild: <OpenStudio /> },
  },
  expansion: {
    product: 'xp',
    hero: <HeroBotSignals />,
    demos: { problem: <RuleEditor />, bet: <ThreePieces />, mapping: <AgentFlow />, response: <SignalChain />, monitoring: <Dashboards />, outcome: <Kits /> },
  },
} satisfies Record<keyof typeof caseStudies, { product: string | undefined; hero: ReactNode; demos: Record<string, ReactNode> }>;

type Slug = keyof typeof decks;

/** A case study's slides for its row on Work, read in order as he'd tell it: its card, the summary Home shows, with why it's worth
 *  reading; the product at work; then each point with a demo, in its copy's order. */
export function framesOf(slug: Slug) {
  const { caseStudy } = caseStudies[slug];
  const demos: Record<string, ReactNode> = decks[slug].demos;
  const slides: Record<string, { title: string; line?: string }> = caseStudy.slides;
  return [
    { ...caseStudy.opening, demo: <Product of={slug} />, cover: true },
    { ...caseStudy.hero, demo: decks[slug].hero },
    ...Object.entries(slides).flatMap(([id, s]) => (demos[id] ? [{ ...s, demo: demos[id] }] : [])),
  ];
}

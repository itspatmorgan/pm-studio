import type { ReactNode } from 'react';
import { AgentFlow, Dashboards, HeroBotSignals, Kits, RuleEditor, SignalChain, ThreePieces } from '@/systems/uads/components/expansion';
import { DaysToQuery, FigmaFlow, QueryBuilderDemo, QueryNaturalLanguage, QuerySearchBlank, QuerySentence } from '@/systems/uads/components/query-builder';
import { GalleryGrowth, Handoff, OpenStudio, RulesMap, ScopeCheck, MiddleGround, Workspace } from '@/systems/uads/components/studio-case';
import { AdeJobs, AutoAccepted, AutomationConfig, HeroRule, JobReview, MessageDetail } from '@/systems/uads/components/sublime';
import { Product } from '@/systems/uads/components/work-card';
import { caseStudies } from './case-studies';

/** Each case study's product at work: the demo for each of its slides, by the slide's id in its copy, which sets their order. A slide
 *  with no demo of the product (the press, the timeline) isn't here, and Work leaves it out. */
export const decks = {
  'sublime-agents': {
    product: 'sb',
    demos: { problem: <MessageDetail variant="gap" />, handoff: <MessageDetail variant="handoff" />, rule: <HeroRule />, review: <JobReview />, trust: <AutomationConfig />, alone: <AutoAccepted />, outcome: <AdeJobs /> },
  },
  'query-language': {
    product: undefined,
    demos: { hero: <QueryBuilderDemo />, problem: <QuerySearchBlank />, insight: <QuerySentence />, explore: <FigmaFlow sequence="select" />, filtering: <FigmaFlow sequence="filter" />, relationships: <FigmaFlow sequence="direction" />, outcome: <DaysToQuery />, today: <QueryNaturalLanguage /> },
  },
  'design-studio': {
    product: 'sc',
    demos: { hero: <Workspace />, bet: <MiddleGround />, adoption: <GalleryGrowth />, agents: <RulesMap />, scope: <ScopeCheck />, handoff: <Handoff />, rebuild: <OpenStudio /> },
  },
  expansion: {
    product: 'xp',
    demos: { hero: <HeroBotSignals />, problem: <RuleEditor />, bet: <ThreePieces />, mapping: <AgentFlow />, response: <SignalChain />, monitoring: <Dashboards />, outcome: <Kits /> },
  },
} satisfies Record<keyof typeof caseStudies, { product: string | undefined; demos: Record<string, ReactNode> }>;

type Slug = keyof typeof decks;

/** A case study's slides for its row on Work, read in order as he'd tell it: its card, the summary Home shows, with why it's worth
 *  reading; then each slide with a demo, in its copy's order. */
export function framesOf(slug: Slug) {
  const { caseStudy } = caseStudies[slug];
  const demos: Record<string, ReactNode> = decks[slug].demos;
  const slides: Record<string, { title: string; line?: string }> = caseStudy.slides;
  return [
    { ...caseStudy.opening, demo: <Product of={slug} />, cover: true },
    ...Object.entries(slides).flatMap(([id, s]) => (demos[id] ? [{ ...s, demo: demos[id] }] : [])),
  ];
}

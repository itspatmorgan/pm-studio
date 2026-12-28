/** @studio-id nkvzer6cpvghe7yv */
import { defineVisual } from '@module/visuals';
import { PassageDrawing } from '@/systems/uads/components/ovid';
import { PageCard } from '../../_components/PageCard';

// Work's card: its line as the page says it now, over the compasses the page closes on.
export const visual = defineVisual({ format: 'link-preview', type: 'link-preview', status: 'selected', live: 'the link preview for itspatmorgan.com/work' });

export default function Version() {
  return (
    <PageCard path="/work" title="Work" line="14+ years moving between design, code, and strategy."><PassageDrawing of="compass" /></PageCard>
  );
}

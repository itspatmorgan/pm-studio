/** @studio-id xg20vpsmep1vdy3a */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Some work is yours and yours alone: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={13} />;
}

/** @studio-id y9b20ffqsv3wd2gx */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Find the SMIT: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={44} />;
}

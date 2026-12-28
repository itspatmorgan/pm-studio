/** @studio-id 75k5dwyrsdk6rybd */
import { defineVisual } from '@module/visuals';
import { BesideBanner } from '../../_components/ReadmeBanner';

// The link preview's picture, with the headline and a dark version: the name on the left, a real screen open in the studio on the right.
export const visual = defineVisual({ format: 'link-preview', status: 'selected' });

export default function Version() {
  return <BesideBanner />;
}

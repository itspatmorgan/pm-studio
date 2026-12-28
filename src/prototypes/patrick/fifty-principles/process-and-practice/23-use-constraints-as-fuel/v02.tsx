/** @studio-id qpnerfyvk3ezem19 */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Use constraints as fuel: Four walls, and a line that makes something of them.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={23} rest={1} />;
}

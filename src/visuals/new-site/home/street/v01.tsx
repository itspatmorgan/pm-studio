/** @studio-id ryd9qgj3f70yv94m */
import { defineVisual } from '@module/visuals';
import { useState } from 'react';
import { Street } from '@/systems/uads/components/street';
import { Sheet } from '../../_components/Sheet';

// As the home page has it: the street to walk along, with the sun to move under it.
export const visual = defineVisual({ format: 'figure', type: 'live-graphic', status: 'selected', published: { at: 'itspatmorgan.com' } });

export default function Version() {
  const [hour, setHour] = useState<number | null>(18.4);
  return (
    <Sheet format={visual.format}>
      <Street now={18.4} hour={hour} onHour={setHour} />
    </Sheet>
  );
}

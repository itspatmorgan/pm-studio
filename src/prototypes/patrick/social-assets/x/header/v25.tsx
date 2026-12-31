/** @studio-id xchtkg6qd1yfws0e */
import { useMemo } from 'react';
import { defineVisual, useAdjust } from '@module/visuals';
import { Banner } from '../../_components/Banner';
import { signed } from '../../_components/ribbon-and-mark';

// v23, with what makes it up open to setting by hand. It starts as v23 is.
export const visual = defineVisual({
  format: 'x-header',
  note: 'The same as v23, now with adjustments for its lines, ribbon, mark and paper',
  adjust: {
    lines: { group: 'Lines', label: 'How many', value: 54, min: 16, max: 96, step: 1 },
    weight: { group: 'Lines', label: 'Weight', value: 1.1, min: 0.4, max: 4, step: 0.1, unit: 'px' },
    ink: { group: 'Lines', label: 'Strength', value: 60, min: 15, max: 100, step: 1, unit: '%' },
    open: { group: 'Ribbon', label: 'Width', value: 100, min: 40, max: 150, step: 1, unit: '%' },
    turn: { group: 'Ribbon', label: 'Twist', value: 100, min: 40, max: 180, step: 1, unit: '%' },
    loose: { group: 'Ribbon', label: 'Loosens by', about: 'How far across the ruled lines have come fully loose', value: 68, min: 48, max: 100, step: 1, unit: '%' },
    tall: { group: 'Mark', label: 'Size', value: 15, min: 6, max: 50, step: 1, unit: '%' },
    across: { group: 'Mark', label: 'Across', value: 58, min: 5, max: 95, step: 1, unit: '%' },
    down: { group: 'Mark', label: 'Down', value: 79, min: 10, max: 90, step: 1, unit: '%' },
    paper: { group: 'Paper', label: 'Color', value: 'paper', options: { paper: 'Paper', sand: 'Sand', night: 'Night' } },
  },
});

export default function Version() {
  const { lines, weight, ink, open, turn, loose, tall, across, down, paper } = useAdjust(visual);
  const draw = useMemo(
    () =>
      signed(
        { lines, weight, ink: ink / 100, open: open / 100, turn: turn / 100, loose: loose / 100 },
        { tall: tall / 100, across: across / 100, down: down / 100 },
      ),
    [lines, weight, ink, open, turn, loose, tall, across, down],
  );
  return <Banner format={visual.format} draw={draw} on={paper} />;
}

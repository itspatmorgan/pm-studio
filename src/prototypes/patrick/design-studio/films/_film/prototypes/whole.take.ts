import type { Take } from '@module/film';
import opening from './opening.take.ts';

// The same opening without the studio around it.
export default { ...opening, alone: true } satisfies Take;

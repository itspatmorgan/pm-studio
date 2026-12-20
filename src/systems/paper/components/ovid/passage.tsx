import type { ReactNode } from 'react';
import { Wings } from '../wings';
import { Caption } from '../figure';
import { wide } from '../section';
import { caption } from '../type';
import { Binding } from './binding';
import { Breeze } from './breeze';
import { Course } from './course';
import { Labyrinth } from './labyrinth';

// Unknown Arts takes its name from a line of Ovid about Daedalus. Most pages end on another part of the same story, drawn, with what it
// says in plain English and where it is in the Latin.

type Scene = 'wings' | 'binding' | 'breeze' | 'course' | 'labyrinth';
const passages: Record<Scene, { draws: ReactNode; says: string; line: string; tall: string }> = {
  labyrinth: { draws: <Labyrinth />, says: 'So many winding ways that Daedalus himself could hardly find the door again', line: 'VIII.166', tall: 'h-[340px] md:h-[clamp(440px,66svh,620px)]' },
  wings: { draws: <Wings />, says: 'He lays feathers in order, the smallest first, to make wings', line: 'VIII.189', tall: 'h-[clamp(170px,46vw,360px)] md:h-[clamp(360px,50svh,480px)]' },
  binding: { draws: <Binding />, says: 'He binds them with thread and wax, then bends them, so they look like a real bird’s', line: 'VIII.193', tall: 'h-[260px] md:h-[clamp(360px,52svh,480px)]' },
  breeze: { draws: <Breeze />, says: 'Icarus chases the feathers the breeze has lifted', line: 'VIII.197', tall: 'h-[360px] md:h-[clamp(340px,48svh,440px)]' },
  course: { draws: <Course />, says: 'Fly the middle course: too low and the sea weighs the feathers down, too high and the sun burns them', line: 'VIII.203', tall: 'h-[320px] md:h-[clamp(400px,56svh,520px)]' },
};

/** Only the drawing, filling whatever frame it's in, for a picture of it. */
export const PassageDrawing = ({ of }: { of: Scene }) => passages[of].draws;

export function Passage({ of }: { of: Scene }) {
  const { draws, says, line, tall } = passages[of];
  return (
    <figure className={of === 'wings' ? 'mt-12 md:mt-20' : 'mt-(--section)'}>
      <div className={`relative ${tall}`}>{draws}</div>
      <div className={wide}><Caption controls={<span className={`${caption} not-italic`}>Ovid, Metamorphoses {line}</span>}>{says}</Caption></div>
    </figure>
  );
}

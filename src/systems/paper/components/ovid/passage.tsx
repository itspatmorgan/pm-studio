import type { ReactNode } from 'react';
import { Wings } from '../wings';
import { Caption } from '../figure';
import { wide } from '../section';
import { caption } from '../type';
import { Binding } from './binding';
import { Breeze } from './breeze';
import { Course } from './course';
import { Aloft } from './aloft';
import { Away } from './away';
import { Labyrinth } from './labyrinth';
import { Plan } from './plan';
import { Row } from './row';
import { Together } from './together';
import { Meander } from './meander';
import { Offing } from './offing';
import { Tide } from './tide';
import { Quill } from './quill';
import { Compass } from './compass';

// Unknown Arts takes its name from a line of Ovid about Daedalus. Most pages end on another part of the same story, drawn, with what it
// says in plain English and where it is in the Latin.

export type Scene = 'wings' | 'binding' | 'breeze' | 'course' | 'labyrinth' | 'lost' | 'plan' | 'row' | 'out' | 'aloft' | 'together' | 'away' | 'meander' | 'offing' | 'tide' | 'quill' | 'compass';
export const passages: Record<Scene, { draws: ReactNode; says: string; line: string; tall: string }> = {
  labyrinth: { draws: <Labyrinth />, says: 'So many winding ways that Daedalus himself could hardly find the door again', line: 'VIII.166', tall: 'h-[340px] md:h-[clamp(440px,66svh,620px)]' },
  wings: { draws: <Wings />, says: 'He lays feathers in order, the smallest first, to make wings', line: 'VIII.189', tall: 'h-[clamp(170px,46vw,360px)] md:h-[clamp(360px,50svh,480px)]' },
  binding: { draws: <Binding />, says: 'He binds them with thread and wax, then bends them, so they look like a real bird’s', line: 'VIII.193', tall: 'h-[260px] md:h-[clamp(360px,52svh,480px)]' },
  breeze: { draws: <Breeze />, says: 'Icarus chases the feathers the breeze has lifted', line: 'VIII.197', tall: 'h-[360px] md:h-[clamp(340px,48svh,440px)]' },
  // About tells the whole story, and these are the parts only it draws.
  lost: { draws: <Labyrinth way="lost" />, says: 'So many winding ways that Daedalus himself could hardly find the door again', line: 'VIII.166', tall: 'h-[320px] md:h-[clamp(400px,58svh,540px)]' },
  plan: { draws: <Plan />, says: 'Minos may close the land and the sea, but the sky is open. We’ll go that way', line: 'VIII.185–187', tall: 'h-[220px] md:h-[clamp(300px,42svh,380px)]' },
  row: { draws: <Row />, says: 'He lays the feathers in order, starting with the smallest, each a little longer than the last', line: 'VIII.189–190', tall: 'h-[220px] md:h-[clamp(300px,42svh,380px)]' },
  out: { draws: <Labyrinth way="out" />, says: 'He sets his mind to unknown arts, and alters nature', line: 'VIII.188–189', tall: 'h-[360px] md:h-[clamp(460px,66svh,620px)]' },
  aloft: { draws: <Aloft />, says: 'The maker balances himself on his two wings and hangs in the air', line: 'VIII.200–202', tall: 'h-[200px]' },
  together: { draws: <Together />, says: 'He flies ahead, afraid for his companion, as a bird leads its young out of the nest', line: 'VIII.213–214', tall: 'h-[260px] md:h-[clamp(340px,48svh,440px)]' },
  away: { draws: <Away />, says: 'Samos on the left, and Delos and Paros already behind them', line: 'VIII.220–221', tall: 'h-[260px] md:h-[clamp(340px,48svh,460px)]' },
  meander: { draws: <Meander />, says: 'Like the Maeander, which runs back into itself and sees the waves still to come', line: 'VIII.162–166', tall: 'h-[300px] md:h-[clamp(420px,60svh,560px)]' },
  offing: { draws: <Offing />, says: 'Samos on the left, and Delos and Paros already behind them', line: 'VIII.220–221', tall: 'h-[300px] md:h-[clamp(400px,58svh,540px)]' },
  tide: { draws: <Tide />, says: 'Samos on the left, and Delos and Paros already behind them', line: 'VIII.220–221', tall: 'h-[320px] md:h-[clamp(420px,60svh,560px)]' },
  quill: { draws: <Quill />, says: 'He lays feathers in order, the smallest first, to make wings', line: 'VIII.189', tall: 'h-[260px] md:h-[clamp(360px,52svh,480px)]' },
  course: { draws: <Course />, says: 'Fly the middle course: too low and the sea weighs the feathers down, too high and the sun burns them', line: 'VIII.203', tall: 'h-[320px] md:h-[clamp(400px,56svh,520px)]' },
  compass: { draws: <Compass />, says: 'Two iron arms joined at one knot: while one stands still, the other draws a circle', line: 'VIII.247–249', tall: 'h-[320px] md:h-[clamp(400px,56svh,520px)]' },
};

/** Only the drawing, filling whatever frame it's in, for a picture of it. */
export const PassageDrawing = ({ of }: { of: Scene }) => passages[of].draws;

/** `near` sets it a step closer to what's above, where that ends in its own space (a list's last rule). */
export function Passage({ of, near }: { of: Scene; near?: boolean }) {
  const { draws, says, line, tall } = passages[of];
  return (
    <figure className={of === 'wings' ? 'mt-12 md:mt-20' : near ? 'mt-(--item)' : 'mt-(--section)'}>
      <div className={`relative ${tall}`}>{draws}</div>
      <div className={wide}><Caption controls={<span className={`${caption} not-italic`}>Ovid, Metamorphoses {line}</span>}>{says}</Caption></div>
    </figure>
  );
}

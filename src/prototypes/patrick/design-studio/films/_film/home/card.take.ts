import type { Take } from '@module/film';
import { asOf, round } from '../visuals/rounds.ts';
import { held } from './front.ts';

// The picture that shares it, with the rounds it took, in the prototype it belongs to. The system is a click away.
export default {
  ...round(3),
  async play({ page, mark, hold, click, move, skip }) {
    await asOf(page, 3);
    await held(page);
    await move(page.getByRole('link', { name: /Share Card$/ }).first(), 0);
    await skip(1500);
    mark('card');
    await hold(2500);
    await click(page.getByRole('link', { name: 'Open Material 3 system' }), 900);
    mark('leaves');
    await hold(2000);
  },
} satisfies Take;

import type { Take } from '@module/film';
import { asPurple, CARD, CLOSE, house, visit } from './house.ts';

// The house with the system's colors as they come: Material's purple, beside a tile painted in cobalt.
export default {
  ...house,
  // Dusk, when the house's own controls are dark.
  dark: { at: '2026-12-10T17:45:00Z' },
  async play({ page, mark, hold, click, look, skip }) {
    const view = await visit(page, skip);
    await asPurple(view);
    await skip(500);
    mark('purple');
    await hold(400);
    await click({ x: 1218, y: 843 }, 900);
    mark('ask');
    await look(CARD, CLOSE);
    await hold(4500);
  },
} satisfies Take;

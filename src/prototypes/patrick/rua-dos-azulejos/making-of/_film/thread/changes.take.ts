import type { Take } from '@module/film';
import { bare, GOLDEN, openForm, STREET, style } from './street.ts';

// Post 1. The empty house trying on one tradition after another, with nothing over the street.
export default {
  address: STREET,
  viewport: { width: 1280, height: 720 },
  density: 2,
  alone: true,
  at: GOLDEN,
  preroll: 11000,
  async play({ page, mark, hold, skip, pointer }) {
    pointer(false);
    await openForm({ page, skip });
    await bare(page);
    await style(page, ':has(> form),form{visibility:hidden!important}form *{visibility:hidden!important}');
    mark('empty');
    await hold(700);
    for (const name of ['Hispano-Moresque', 'Pattern Carpets', 'Stenciled', 'Modernist']) {
      await page
        .locator('form button', { hasText: name })
        .first()
        .evaluate(b => (b as HTMLElement).click());
      mark(name);
      await hold(1300);
    }
  },
} satisfies Take;

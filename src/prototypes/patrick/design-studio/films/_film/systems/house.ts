import type { Frame, Page } from '@module/film';
import { purple } from './colors.ts';

/** Rua's blue and white house, with one of its tiles up close and what's said about it. */
export const house = {
  address: '/prototypes/fjyyzgfcb0h6dd6e/artifacts/k7m4p9r2v5w8x3z6',
  viewport: { width: 1440, height: 900 },
  density: 2,
  at: '2026-12-10T17:04:00Z',
  preroll: 14_000,
};
export const CARD = { x: 900, y: 640 };
export const CLOSE = 1.3;

export async function visit(page: Page, skip: (ms: number) => Promise<void>): Promise<Frame> {
  const view =
    page.frames().find(f => f !== page.mainFrame() && f.url().includes('studio-preview')) ?? page.mainFrame();
  await view.evaluate(() => {
    const hide = () => {
      for (const b of document.querySelectorAll<HTMLElement>('button, a'))
        if (/Maker$|Turn on sound$|^Tour the street/.test(b.textContent ?? ''))
          b.style.setProperty('opacity', '0', 'important');
      for (const e of document.querySelectorAll<HTMLElement>('div, span, p'))
        if (!e.childElementCount && /^It’s \d/.test(e.textContent ?? '')) e.style.visibility = 'hidden';
      requestAnimationFrame(hide);
    };
    hide();
  });
  await view
    .getByRole('button', { name: /Blue and White/ })
    .first()
    .evaluate(e => (e as HTMLElement).click());
  await skip(16_000);
  await view.evaluate(() => {
    // Pressing a control here points at it. What it would open isn't part of this.
    for (const kind of ['pointerdown', 'mousedown', 'click'])
      addEventListener(kind, e => (e.stopImmediatePropagation(), e.preventDefault()), true);
    for (const e of document.querySelectorAll('[class*=_root_]'))
      if (e.querySelector('[class*=streetViewport]')) e.setAttribute('data-street', '');
  });
  return view;
}
export const asPurple = (view: Frame) => purple(view, '[data-street]');

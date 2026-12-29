import type { Page } from '@module/film';

/** Rua's own view, whether it's filmed alone or in the studio. */
export const viewOf = (page: Page) =>
  page.frames().find(f => f !== page.mainFrame() && f.url().includes('studio-preview')) ?? page.mainFrame();

/** The maker's own button, the sound prompt and the time aren't part of the story. */
export const quiet = (page: Page) =>
  viewOf(page).evaluate(() => {
    const hide = () => {
      for (const b of document.querySelectorAll('button'))
        if (/Maker$|Turn on sound$/.test(b.textContent ?? '')) b.style.visibility = 'hidden';
      for (const e of document.querySelectorAll<HTMLElement>('div, span, p'))
        if (!e.childElementCount && /^It’s \d/.test(e.textContent ?? '')) e.style.visibility = 'hidden';
    };
    new MutationObserver(hide).observe(document.body, { childList: true, subtree: true, characterData: true });
    hide();
  });

/** The street in the studio, once its opening has played. */
export const opened = {
  address: '/prototypes/fjyyzgfcb0h6dd6e/artifacts/k7m4p9r2v5w8x3z6',
  viewport: { width: 1440, height: 900 },
  density: 2,
  at: '2026-12-10T17:04:00Z',
  preroll: 14_000,
};

/** Takes the street back to its start, with nothing behind the wall or in front of it. */
export async function flatten(page: Page) {
  await quiet(page);
  const view = viewOf(page);
  await view.addStyleTag({ content: '[class*=farCity], [class*=nearBranch], [class*=haze] { opacity: 0 }' });
  await view.evaluate(() => {
    for (let e = document.querySelector('[class*=farCity]'); e; e = e.parentElement)
      if (e.scrollWidth > e.clientWidth + 500) e.scrollTo({ left: 0, behavior: 'instant' });
    // Only the frame matters here, not what can be done in it.
    const hide = () => {
      // By size as well as by its words: what's around a button can say the same thing as the button.
      for (const b of document.querySelectorAll<HTMLElement>('div, span, button, a'))
        if (b.offsetHeight < 90 && b.offsetWidth < 330 && /Design your house|Tour the street/.test(b.textContent ?? ''))
          b.style.setProperty('opacity', '0', 'important');
      requestAnimationFrame(hide);
    };
    hide();
  });
}

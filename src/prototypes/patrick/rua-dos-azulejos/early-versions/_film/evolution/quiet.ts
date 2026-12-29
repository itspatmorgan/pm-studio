import type { Page } from '@module/film';

/** The sound prompt and the maker's own button aren't part of the story. */
export const quiet = (page: Page) =>
  page.evaluate(() => {
    const hide = () =>
      document
        .querySelectorAll('button')
        .forEach(b => /Maker$|Turn on sound$/.test(b.textContent ?? '') && (b.style.visibility = 'hidden'));
    new MutationObserver(hide).observe(document.body, { childList: true, subtree: true });
    hide();
  });

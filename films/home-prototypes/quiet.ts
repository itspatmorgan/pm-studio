import type { Page } from 'playwright';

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

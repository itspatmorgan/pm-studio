import type { Page } from '@module/film';

/** The studio's front page, as it opens. */
export const front = { address: '/', viewport: { width: 1440, height: 900 }, density: 2, preroll: 5000 };

/** What's pressed shows the press and goes no further: where it leads is the next shot. */
export const held = (page: Page) =>
  page.evaluate(() =>
    addEventListener('click', e => (e.stopImmediatePropagation(), e.preventDefault()), true),
  );

/** Moves the front page without showing it move. */
export const to = (page: Page, top: number) =>
  page.evaluate(top => {
    for (const e of document.querySelectorAll('main, div'))
      if (e.scrollHeight > e.clientHeight + 300 && /auto|scroll/.test(getComputedStyle(e).overflowY))
        e.scrollTo({ top, behavior: 'instant' });
  }, top);

/** The system in the street's blue, by day and after dark. Only on the page: the system's own files aren't touched. */
const BLUE = {
  light: {
    '--primary': '#0b57d0',
    '--color-on-primary': '#ffffff',
    '--color-primary-container': '#d3e3fd',
    '--color-on-primary-container': '#041e49',
    '--secondary': '#00639b',
    '--color-secondary-container': '#c2e7ff',
    '--color-on-secondary-container': '#001d35',
    '--color-surface': '#ffffff',
    '--color-surface-container-low': '#f8fafd',
    '--color-surface-container': '#f0f4f9',
    '--color-surface-container-high': '#e9eef6',
    '--color-surface-container-highest': '#dde3ea',
  },
  dark: {
    '--primary': '#a8c7fa',
    '--color-on-primary': '#062e6f',
    '--color-primary-container': '#0842a0',
    '--color-on-primary-container': '#d3e3fd',
    '--secondary': '#7fcfff',
    '--color-secondary-container': '#004a77',
    '--color-on-secondary-container': '#c2e7ff',
    '--color-surface': '#131314',
    '--color-surface-container-low': '#1b1b1c',
    '--color-surface-container': '#1e1f20',
    '--color-surface-container-high': '#282a2c',
    '--color-surface-container-highest': '#333537',
  },
};
export const blue = (page: Page) =>
  page.evaluate(BLUE => {
    const dark =
      document.documentElement.classList.contains('dark') || document.documentElement.dataset.theme === 'dark';
    for (const e of document.querySelectorAll<HTMLElement>('.material-theme'))
      for (const [role, color] of Object.entries(BLUE[dark ? 'dark' : 'light'])) e.style.setProperty(role, color);
  }, BLUE);

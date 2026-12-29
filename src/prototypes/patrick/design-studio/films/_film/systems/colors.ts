import type { Frame, Page } from '@module/film';

/** Material's own purple, as the system publishes it, and the blue Rua dos Azulejos gives it. */
const ROLES: Record<string, [from: string, to: string]> = {
  '--primary': ['#6750a4', '#0b57d0'],
  '--color-primary-container': ['#eaddff', '#d3e3fd'],
  '--color-on-primary-container': ['#4f378b', '#041e49'],
  '--color-inverse-primary': ['#d0bcff', '#a8c7fa'],
  '--secondary': ['#625b71', '#00639b'],
  '--color-secondary-container': ['#e8def8', '#c2e7ff'],
  '--color-on-secondary-container': ['#4a4458', '#001d35'],
  '--color-surface': ['#fef7ff', '#ffffff'],
  '--color-surface-container-low': ['#f7f2fa', '#f8fafd'],
  '--color-surface-container': ['#f3edf7', '#f0f4f9'],
  '--color-surface-container-high': ['#ece6f0', '#e9eef6'],
  '--color-surface-container-highest': ['#e6e0e9', '#dde3ea'],
  '--color-on-surface': ['#1d1b20', '#1f1f1f'],
  '--color-on-surface-variant': ['#49454f', '#444746'],
  '--color-outline': ['#79747e', '#747775'],
  '--color-outline-variant': ['#cac4d0', '#c4c7c5'],
};

/** Gives the page a `recolor(ms)` that takes the system from purple to blue, and starts it purple. Only on the page: the system's own
 *  files aren't touched. `where` is what carries its colors. */
export const purple = (page: Page | Frame, where = '.material-theme') =>
  page.evaluate(
    ({ ROLES, where }) => {
      // The controls' own fades would each trail behind the color they follow.
      const still = document.createElement('style');
      still.textContent = `${where}, ${where} * { transition: none !important }`;
      document.head.append(still);
      const rgb = (hex: string) => [1, 3, 5].map(i => Number.parseInt(hex.slice(i, i + 2), 16));
      const draw = (p: number) => {
        for (const e of document.querySelectorAll<HTMLElement>(where)) {
          for (const [role, [from, to]] of Object.entries(ROLES)) {
            const [a, b] = [rgb(from), rgb(to)];
            e.style.setProperty(role, `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * p)).join(' ')})`);
          }
        }
        if (p < 0.5) return;
        // The values written beside the colors change with them.
        const said = Object.fromEntries(Object.values(ROLES));
        const words = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        while (words.nextNode()) {
          const text = words.currentNode.nodeValue?.trim() ?? '';
          if (said[text]) words.currentNode.nodeValue = said[text];
        }
      };
      draw(0);
      (window as unknown as { recolor(ms: number): void }).recolor = ms => {
        const began = performance.now();
        const step = () => {
          const p = Math.min(1, (performance.now() - began) / ms);
          draw(p * p * (3 - 2 * p));
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      };
    },
    { ROLES, where },
  );

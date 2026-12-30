import type { Page, Take } from '@module/film';

// Post 7. The Visual Breakdown canvas: along the layers of a house after dark to the house they make, then back to the same house as
// the rain is built up over it.
// The canvas moves by whole page pixels, so it's filmed on a page three times the size: its steps are then too small to see.
const SIZE = 3;

/** Moves the canvas's own camera to a view (the middle of it, and how much it's scaled) over time, gently at both ends. */
const look = (page: Page, view: { x: number; y: number; zoom: number }, ms = 0) =>
  page.evaluate(
    ({ view, ms }) => {
      type Camera = { state: { scrollX: number; scrollY: number; zoom: { value: number } }; setState: (state: object) => void };
      const root = document.querySelector('.excalidraw')!;
      let fiber = (root as unknown as Record<string, any>)[Object.keys(root).find(key => key.startsWith('__reactFiber'))!];
      while (fiber && fiber.stateNode?.state?.scrollX === undefined) fiber = fiber.return;
      const camera = fiber.stateNode as Camera;
      const at = () => {
        const zoom = camera.state.zoom.value;
        return { x: innerWidth / 2 / zoom - camera.state.scrollX, y: innerHeight / 2 / zoom - camera.state.scrollY, zoom };
      };
      const put = ({ x, y, zoom }: typeof view) => camera.setState({ zoom: { value: zoom }, scrollX: innerWidth / 2 / zoom - x, scrollY: innerHeight / 2 / zoom - y });
      if (!ms) return put(view);
      const from = at();
      const began = performance.now();
      const step = () => {
        const share = Math.min(1, (performance.now() - began) / ms);
        const gone = share * share * (3 - 2 * share);
        const between = (a: number, b: number) => a + (b - a) * gone;
        put({ x: between(from.x, view.x), y: between(from.y, view.y), zoom: from.zoom * (view.zoom / from.zoom) ** gone });
        if (share < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    },
    { view, ms }
  );

export default {
  address: '/prototypes/fjyyzgfcb0h6dd6e/artifacts/pkggwn6fjpkafgaz?studio-frame=immersive',
  viewport: { width: 1280 * SIZE, height: 720 * SIZE },
  density: 1,
  preroll: 5000,
  async play({ page, mark, hold, skip, pointer }) {
    pointer(false);
    await page.addStyleTag({ content: 'body *{visibility:hidden!important}.excalidraw canvas{visibility:visible!important}' });
    await look(page, { x: 1010, y: 9010, zoom: 0.6 * SIZE });
    await skip(3000);
    mark('layers');
    await hold(1300);
    await look(page, { x: 2090, y: 9340, zoom: 0.6 * SIZE }, 5000);
    await hold(6600);
    mark('rain');
    await look(page, { x: 1450, y: 6990, zoom: 0.425 * SIZE }, 2200);
    await hold(3200);
    await look(page, { x: 2070, y: 7105, zoom: 0.66 * SIZE }, 3000);
    await hold(4800);
    mark('end');
  },
} satisfies Take;

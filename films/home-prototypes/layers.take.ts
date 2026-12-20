import type { Page } from 'playwright';
import { defineTake } from '../../src/modules/film/film.ts';

/** The canvas's own layers, put in the order they had before: the branch third, behind the wall. `forward` is how far it has come
 *  to the front. They're moved on the page only; a take never saves. */
const order = (page: Page) =>
  page.evaluate(() => {
    type Element = {
      id: string;
      type: string;
      x: number;
      y: number;
      text?: string;
      groupIds?: string[];
      version: number;
    };
    type Api = { getSceneElements(): Element[]; updateScene(scene: { elements: Element[] }): void };
    // The editor hands its controls only to the page that holds it, so they're found from what it drew.
    const root = document.querySelector('.excalidraw')!;
    const key = Object.keys(root).find(k => k.startsWith('__reactFiber'))!;
    type Fiber = { return: Fiber | null; memoizedState: { memoizedState: unknown; next: unknown } | null };
    let api: Api | undefined;
    for (let f: Fiber | null = (root as unknown as Record<string, Fiber>)[key]; f && !api; f = f.return)
      for (let s = f.memoizedState; s && typeof s === 'object' && 'next' in s && !api; s = s.next as typeof s)
        if (typeof (s.memoizedState as Api | null)?.updateScene === 'function') api = s.memoizedState as Api;
    if (!api) throw new Error('The canvas has no controls to move its layers with.');

    const from = api.getSceneElements().map(e => ({ ...e }));
    const STEP = { x: 390, y: 75 };
    // How many places each layer is from where it ends up.
    const away: Record<string, number> = { Haze: 1, Wall: 1, Branch: -2 };
    const names = ['Sky', 'City', 'Haze', 'Wall', 'Branch'];
    const at = (name: string) => from.find(e => e.text?.endsWith(`. ${name}`))!;
    const layerOf = (e: Element) => {
      const group = e.groupIds?.find(g => g.startsWith('layer-'));
      if (group) return names[Number(group.slice(6)) - 1];
      return names.find(n => e.type === 'text' && e.x === at(n).x && e.y >= at(n).y && e.y < at(n).y + 80);
    };
    const beside = (e: Element) => e.y > 2700 && e.y < 3500 && (e.x === 0 || e.x === 2780);
    let version = 1;
    const draw = (forward: number, lift: number, together: number) => {
      version++;
      api.updateScene({
        elements: from.map(e => {
          const name = layerOf(e);
          if (beside(e)) return { ...e, opacity: e.x ? together * 100 : 0, version: e.version + version };
          if (!name) return e;
          const places = (away[name] ?? 0) * (1 - forward);
          const said =
            e.text === undefined
              ? {}
              : e === at(name)
                ? { text: `${names.indexOf(name) + 1 + Math.round(places)}. ${name}` }
                : {};
          if ('text' in said) Object.assign(said, { originalText: said.text });
          return {
            ...e,
            ...said,
            ...(name === 'Branch' && e.text !== undefined && e !== at(name) ? { opacity: 0 } : {}),
            x: e.x + places * STEP.x,
            y: e.y + places * STEP.y - (name === 'Branch' ? lift : 0),
            version: e.version + version,
          };
        }),
      });
    };
    draw(0, 0, 0);
    const ease = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);
    (window as unknown as { bringForward(): void }).bringForward = () => {
      const began = performance.now();
      const step = () => {
        const t = performance.now() - began;
        const p = ease(Math.min(1, t / 1200));
        draw(p, Math.sin(Math.PI * p) * 170, Math.max(0, Math.min(1, (t - 1200) / 350)));
        if (t < 1600) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
  });

// The canvas where the opening is worked out: the frame pulled apart into its five layers, and the branch brought to the front.
export default defineTake(import.meta, {
  address: '/prototypes/fjyyzgfcb0h6dd6e/artifacts/pkggwn6fjpkafgaz',
  viewport: { width: 1440, height: 900 },
  density: 2,
  preroll: 6000,
  async play({ page, mark, hold, click, look, skip }) {
    // It opens showing everything. Come in on the opening's layers off camera.
    const zoom = async () =>
      Number.parseInt(
        await page
          .getByText(/^\d+%$/)
          .first()
          .innerText(),
        10,
      );
    await page.mouse.move(567, 311);
    await page.keyboard.down('Control');
    for (let i = 0; i < 60 && (await zoom()) < 33; i++) {
      await page.mouse.wheel(0, -4);
      await skip(50);
    }
    await page.keyboard.up('Control');
    await order(page);
    await skip(4000);
    mark('layers');
    await hold(700);
    await look({ x: 960, y: 520 }, 1.5);
    await hold(400);
    await click({ x: 818, y: 422 }, 800);
    mark('branch');
    await hold(3000);
    await page.evaluate('bringForward()');
    mark('forward');
    await hold(3200);
  },
});

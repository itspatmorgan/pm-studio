// Views shown whole. A view placed on a canvas is as tall as its page (customData.fit is 'page'), and follows it as the
// page changes. The studio learns how tall a page is when it takes its picture (the manifest's `pages`), so this sets
// each view's height from that, and moves what's below out of the way. A view without `fit` keeps the height it was given.
//
// It's worked out from the file and the pages each time, by the app and the command line alike, so opening a canvas never
// writes it: a height that followed its page is saved with the next edit.
import { boundsOf, bump, type El } from './elements.ts';
import { BORDER, HEADER_HEIGHT } from './viewPage.ts';
import { run, type Ctx } from './tools.ts';

/** How tall the page a link shows is at a screen width, once the studio knows. */
export type PageHeight = (link: string, viewport: number) => number | undefined;

// The most room kept between a view that grew and what's below it.
const GAP = 80;
// Heights within this of each other are the same page: files round them.
const SAME = 2;

export const isWhole = (el: El) => el.type === 'embeddable' && !el.isDeleted && el.customData?.fit === 'page';

/** The height that shows a page `page` tall at the width a view has. */
export const heightOfPage = (el: El, page: number) =>
  HEADER_HEIGHT + BORDER + Math.round(((el.width - BORDER) * page) / el.customData!.viewport);

/** The elements with every whole view as tall as its page; the same array when they all are. `makeRoom` moves what a
 * taller view would cover. */
export function fitPages(elements: readonly El[], pageHeight: PageHeight, makeRoom = true): readonly El[] {
  let scene = elements;
  const off = (el: El) => {
    const viewport = isWhole(el) && el.link ? el.customData!.viewport : undefined;
    const page = typeof viewport === 'number' ? pageHeight(el.link, viewport) : undefined;
    const height = page && heightOfPage(el, page);
    return height && Math.abs(height - el.height) > SAME ? height : undefined;
  };
  const views = elements.filter(el => off(el) !== undefined).sort((a, b) => a.y - b.y);
  for (const { id } of views) {
    const view = scene.find(el => el.id === id)!;
    scene = resize(scene, view, off(view)!, makeRoom);
  }
  return scene;
}

function resize(input: readonly El[], el: El, height: number, makeRoom: boolean): readonly El[] {
  const oldBottom = el.y + el.height;
  let scene = input.map(e => (e.id === el.id ? bump(e, { height }) : e));
  const section = el.frameId && input.find(e => e.id === el.frameId && !e.isDeleted);
  const inSection = (e: El) => section && e.frameId === section.id && !e.isDeleted;
  const lowest = (list: readonly El[]) => Math.max(...list.filter(inSection).map(e => bottom(e)));
  const pad = section ? Math.max(0, bottom(section) - lowest(input)) : 0;
  if (makeRoom && height > el.height) scene = clear(scene, el, oldBottom, el.y + height);
  // Arrows joined to the view follow its new edge.
  scene = run(scene as El[], 'move', { id: el.id, dy: 0 }, NO_APP).elements;
  if (!section) return scene;
  const needs = lowest(scene) + pad;
  return makeRoom && needs > bottom(section) + SAME ? resize(scene, section, needs - section.y, makeRoom) : scene;
}

// Moves everything from the first thing the taller element would cover, and all that's below it, down by one distance, so
// rows stay rows.
function clear(scene: El[], grown: El, oldBottom: number, newBottom: number): El[] {
  const loose = scene.filter(
    e =>
      !e.isDeleted && e.id !== grown.id && !e.containerId && !(e.type === 'arrow' && (e.startBinding || e.endBinding)),
  );
  const covered = loose.filter(e => {
    const box = boundsOf(e);
    return (
      e.id !== grown.frameId &&
      e.frameId !== grown.id &&
      box.x < grown.x + grown.width &&
      box.x + box.width > grown.x &&
      box.y >= oldBottom - SAME &&
      box.y < newBottom + Math.min(GAP, box.y - oldBottom)
    );
  });
  if (!covered.length) return scene;
  const down = Math.max(
    ...covered.map(e => newBottom + Math.min(GAP, Math.max(0, boundsOf(e).y - oldBottom)) - boundsOf(e).y),
  );
  const from = Math.min(...covered.map(e => boundsOf(e).y));
  const moving = loose.filter(e => boundsOf(e).y >= from);
  const sections = new Set(moving.filter(e => e.type === 'frame').map(e => e.id));
  const ids = moving.filter(e => !sections.has(e.frameId)).map(e => e.id); // A section takes what is in it.
  return run(scene, 'move', { ids, dy: down }, NO_APP).elements;
}

const bottom = (el: El) => {
  const box = boundsOf(el);
  return box.y + box.height;
};
// Moving asks nothing of the app.
const NO_APP: Ctx = { base: '', artifact: () => null };

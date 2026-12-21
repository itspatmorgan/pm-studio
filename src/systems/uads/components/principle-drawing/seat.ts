import { useSyncExternalStore } from 'react';
import type { Drawing } from './pen';

// Where each drawing sits on its sheet. They're different shapes, so each is measured as it ends up, then centred and brought to the same
// part of the sheet. In a column of them the edges line up, and none looks larger than the next.

const [SHEET_W, SHEET_H] = [120, 90];
/** The part of the sheet a drawing fills, one way or the other. */
const [W, H] = [94, 66];
/** A drawing is only resized this much, so its lines stay the weight of the rest. */
const [LEAST, MOST] = [0.8, 1.2];

const seats = new WeakMap<Drawing, string>();
let rule: SVGPathElement | undefined;

const sheet = `0 0 ${SHEET_W} ${SHEET_H}`;
const still = () => () => {};

/** The view box that seats it, measured in the browser. On a server (a site rendering its pages ahead) and while that page wakes up, the
 * whole sheet; React then draws it seated. */
export function useSeat(draw: Drawing) {
  return useSyncExternalStore(still, () => seat(draw), () => sheet);
}

/** The view box that seats it. */
export function seat(draw: Drawing) {
  const known = seats.get(draw);
  if (known) return known;
  if (!rule) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'position:fixed;width:0;height:0;visibility:hidden';
    rule = svg.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'path'));
    document.body.append(svg);
  }
  rule.setAttribute('d', draw(1).map(([d, , opacity = 1]) => (opacity > 0.01 ? d : '')).join(''));
  const box = rule.getBBox();
  const by = box.width && box.height ? Math.max(LEAST, Math.min(MOST, W / box.width, H / box.height)) : 1;
  const [w, h] = [SHEET_W / by, SHEET_H / by];
  const view = [box.x + box.width / 2 - w / 2, box.y + box.height / 2 - h / 2, w, h].map(v => v.toFixed(2)).join(' ');
  seats.set(draw, view);
  return view;
}

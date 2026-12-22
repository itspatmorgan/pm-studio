import { useIsomorphicLayoutEffect } from '@unknown-arts/kit/hooks';
import type { RefObject } from 'react';

/** Draws a box in to its longest line. A box that's as wide as it can be (`w-max` under a `max-w`) keeps all of that width once its
 *  words wrap, which leaves an empty margin beside the shorter lines. This sets the words, finds the least room any line has left
 *  before its own block's edge, and takes that much off the box. Pass what changes its words, so it's measured again. */
export function useFitToLines(box: RefObject<HTMLElement | null>, words: unknown) {
  useIsomorphicLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    el.style.width = '';
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    let spare = Infinity;
    for (let node = walk.nextNode(); node; node = walk.nextNode()) {
      let block = node.parentElement!;
      while (block !== el && getComputedStyle(block).display.startsWith('inline')) block = block.parentElement!;
      const style = getComputedStyle(block);
      const edge = block.getBoundingClientRect().right - parseFloat(style.paddingRight) - parseFloat(style.borderRightWidth);
      range.selectNodeContents(node);
      for (const line of range.getClientRects()) spare = Math.min(spare, edge - line.right);
    }
    if (spare > 1 && spare < Infinity) el.style.width = `${Math.ceil(el.getBoundingClientRect().width - spare) + 1}px`;
  }, [words]);
}

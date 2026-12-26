---
title: Button
description: The one thing a page most wants someone to do, and everything else there is to press.
---

## When to use

Use one black `Button` to a section at most. It’s black on paper, where sand is too quiet to ask, and sand at night.

Everything else that’s pressed is `outlined`: 40px high, a hairline around it, and sand under the pointer. `Press`, in a figure, and `Opens` are both made from it. `cornered` is the same control in the corner of a frame. `celled` is an icon in a cell of a ruled bar, as in the running head: use it for the bar over a slideshow or a sheet, against its right edge. Where one can’t be used yet, as at the end of a slideshow, give it `aria-disabled`, so it dims but doesn’t drop the keyboard.

`choice` is one of a few, side by side in a ruled row, and `pick` is one of a few pictures. Set `aria-pressed` on the one it’s on. In a row that’s the one in sand. On a picture, where sand would be lost, it’s an outline.

The sand is a layer of its own that only fades, in all of these and in the running head. Don’t fade a control’s own background in its place. The browser then paints the control and the grain under it again on every frame, which can show as a flicker. `corner`, the mark on a picture that opens, has the same sand when the picture around it is pointed at.

---
title: Opens
description: A small figure that opens the real thing it’s of.
---

## When to use

Put it around a figure in a `Detail` when the thing it shows is there to be used, such as a canvas or a tool. The figure is enough by itself. The mark in its corner says there’s more, and the caption doesn’t have to.

A large figure that’s used where it stands keeps its own pointer. Give `Opens` a `label` and no figure, and put it inside the figure’s frame: it’s a tab in the bottom corner. The frame’s border goes on the element that holds both the figure and the tab, so the edge runs unbroken around it. On the figure alone, the tab covers it and the corner looks cut out. `Street`, `PatternField` and `PixelField` take one as `opens`.

With no framed figure to be the corner of, such as a page’s introduction, give it a `label` and `apart`, and it’s the same tab with an edge all the way around, where it’s put.

A button that already has a look of its own, such as the square in the running head, is given as `trigger`.

Pass `src` the page to show, which is only loaded when it’s opened, and `href` where that page lives. A page from Design Studio opens by why it’s opened. A thing to use, such as a project’s app or a tool, opens with `?studio-frame=alone`, which leaves the studio off it and keeps anyone from changing it. To show how something was made, or the studio itself, it opens with `?studio-frame=studio`, which keeps the navigation fixed beside it as people look around. It keeps the address it opened on. A figure such as `PixelField` goes on changing behind it, and following it would load the page again and lose what’s been done there.

Open one thing at a time and only what can be used. A picture that’s just larger doesn’t need this.

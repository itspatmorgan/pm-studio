---
title: Studio feed
description: Pieces from Patrick's own Design Studio, as Home's row of tiles or one visual in a frame of any size.
source: Ported from itspatmorgan.com's src/components/studio-feed/ and src/scripts/studio-feed.ts.
---

## When to use

Home shows the first three items in `StudioFeedRow`, the lead wide and the rest square, sharing one height. The Studio feed page places each item's `StudioFeedVisual` in a frame of its own shape, with `large`.

An item the site draws live names its `drawing` (Pattern Engine, Pixel Wave, Pixel Mark); every other one passes the `still` pictures Studio drew, in light and dark. Every item links into Studio. The row's styles are `styles/site/studio-feed.css`.

---
title: Link card
description: The Links page's image cards, and the short lists of links under them.
source: Ported from itspatmorgan.com's src/components/LinkCard.astro and LinkList.astro.
---

## When to use

On the Links page each section leads with at most one `LinkCard`, a real picture of where it goes, then up to two `LinkList` rows. Mark a video with `video`, and the page's lead card with `featured`. A share card's picture uses `focus: 'right'` to show its visual alone; a logo in a row uses `focus: 'mark'`. External links show an arrow. The card's styles are `styles/site/link-card.css`.

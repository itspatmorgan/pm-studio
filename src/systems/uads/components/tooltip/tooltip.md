---
title: Tooltip
description: What a pointer lifts off the page: a label that names a thing, or a card that says more about it.
---

## When to use

Paper lifts two things off the page, and every popup on the site is one of them, so they all look and move alike.

- **A label** names what's under the pointer in a line of Newsreader, on the page's paper and hairline: a principle's title over its drawing, where the running head's buttons go. It's what `TooltipContent` draws by default.
- **A card** says more: a note, or a picture with a note under it, as in the home page's opening list and the career drawn to scale. It casts the page's one hatched shadow, with a soft one under it all. Give `TooltipContent` `card` and a width, and put the words in a `Note`. A [Gloss](../gloss/gloss.md) is the same card, opened from a word.

Use one where a name is worth a look before it's followed. Nothing may be only in a tooltip, since a phone never shows one.

For a popup that isn't a Tooltip, take the same surfaces: `label` for a label's popup, `lifted` for a card's, with a `Card` inside it.

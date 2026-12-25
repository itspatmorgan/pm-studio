---
title: Published essays
description: The essays itspatmorgan.com publishes, for a page in the studio.
---

## When to use

In a prototype that shows Patrick's essays, such as itspatmorgan.com or Pattern Engine. `usePublishedEssays` returns the list the site publishes at `/writing/essays.json`, newest first; hand it to `EssaysProvider` so the timeline and every other part read it. It starts from the copy kept in `personal/src/essays/published.json`, so a page is never empty, and changes to what the site publishes once that arrives.

The site itself reads its essays collection and never uses this. Its `pnpm studio:essays` refreshes the copy.

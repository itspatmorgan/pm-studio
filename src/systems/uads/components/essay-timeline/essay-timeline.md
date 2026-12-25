---
title: Essay timeline
description: Every essay he’s written, a line for each on the day it came out.
---

## When to use

The essays are the page's, not UADS's: wrap the page in `EssaysProvider` with them, newest first, and every part reads them with `useEssays`. itspatmorgan.com reads its essays collection; the itspatmorgan.com prototype reads the list the site publishes at `/writing/essays.json`. `sampleEssays` is four of them, for examples.


Nothing is named until somebody points. Pointing along a year names the nearest essay, and pressing reads it. Pass `lit` when something else on the page points at one. Pass `picks` to set some taller. Where the page names the essay itself, pass `named={false}` and listen with `onLit`.

For an archive, `only` leaves the essays outside a theme faint, `art` sets something beside the name, and `onYear` makes each year a way to it.

## The essays’ art

`EssayArt` draws one essay’s art at any size, and any number can be on a page. With `plays`, it moves while it’s pointed at.

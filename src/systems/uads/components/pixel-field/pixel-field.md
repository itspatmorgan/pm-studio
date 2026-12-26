---
title: Pixel field
description: Two logos from one rule, in four materials, each turning into the other.
---

## When to use

It shows two logos and what holds them together. Patrick’s P and Design Studio’s D have four parts each, so one turns into the other: a pixel moves over, and another folds into the cursor. They’re laid out as pairs, one to a row, and each row is something the marks are made of: ink, the street’s tiles, a drawing by the Pattern Engine, and relief. One is large, and it goes through them all, changing one thing at a time, until somebody picks. It’s for looking at. Making a mark belongs in Pixel Mark’s workbench, which opens on the one that’s up.

Keep it to the best four. A material earns its row by being good at both sizes and by coming from the rest of the work.

`InBraille`, `InLockup` and `InRail` go under it: where the letters come from, the logos beside their names, and the P as the control on a sidebar, where its pixels turn into the arrow.

## The rule

A mark is a letter in braille. A pixel is five units wide and two from the next. In one place the letter leaves empty there may be one other thing: a cursor, a circle, a quarter, a caret or a slash. `parts.ts` is the rule, `manners.ts` is what a part can be made of, `Turning` takes any mark to any other, and `PixelLetter` draws one still.

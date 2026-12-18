---
title: Tooltip
description: A short label for a control, shown on hover or keyboard focus.
docs: https://m3.material.io/components/tooltips/overview
---

## When to use

Use a plain tooltip to name an icon button or another control without words. Keep it to a few words, the same as the control's `label`. Don't put anything in it people need to act on, since touch screens never show it.

It's drawn in the inverse of the surface it sits on: dark on light, light on dark. Where part of a page sets its own colors, such as dark controls over a photo in a light page, mark that part `data-tooltips` and set its `--color-inverse-surface` and `--color-inverse-on-surface`, and tooltips inside it open there.

Put a row of controls in a `TooltipGroup`, so after the first tooltip the next ones open at once as people move along the row.

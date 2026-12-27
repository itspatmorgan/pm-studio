---
title: Foundations
description: What each part of the Material 3 theme is for, how a prototype uses it, and where the values came from.
---

## Color

Colors are named for their job, and come in pairs: text on `primary` is `on-primary`, and text on `surface-container` is `on-surface`. Keep to the pairs and contrast takes care of itself, in light and dark.

| Use | Roles |
| --- | --- |
| The main action, and what's selected | `primary`, `primary-container` |
| Supporting controls | `secondary`, `secondary-container` |
| A contrasting accent | `tertiary`, `tertiary-container` |
| Backgrounds, lowest to highest | `surface-container-lowest`, `-low`, `surface-container`, `-high`, `-highest` |
| Main text, quieter text | `on-surface`, `on-surface-variant` |
| Lines around controls, dividers | `outline`, `outline-variant` |

Material separates layers with surface colors first. Use a shadow only for something that floats.

The scheme is the blue Google's own products use, in place of the purple Material shows as its baseline. Each accent is a palette of tones, and a role is one tone from it:

| Role | Light | Dark |
| --- | --- | --- |
| `primary`, `secondary`, `tertiary`, `error` | 40 | 80 |
| `on-` those | 100 | 20 |
| Their `-container` | 90 | 30 |
| `on-` those containers | 10 | 90 |

The Colors page shows every role by group, with what each group is for. In CSS, a role is `--color-<role>`, except `--primary` and `--secondary`.

### Light, dark, or part of a page

A page follows the studio's color mode. To put part of it in one mode whatever the rest is in, wrap it in [`Scheme`](../components/scheme/scheme.md), and everything inside changes together, tooltips too. Don't copy the dark values into a prototype.

### Colors in a prototype

Use the roles, and keep raw colors for the content itself: a photograph, a pigment, a waveform. A control over a photo takes `scrim` at 60% behind white, since no surface role knows what's under it.

If the work needs a different scheme, change it here, in `styles/theme.css`, so the system and the prototype can't drift apart. [Material Theme Builder](https://material-foundation.github.io/material-theme-builder/) makes a full set from one color.

## Type

Fifteen styles: `display`, `headline`, `title`, `body` and `label`, each `large`, `medium` or `small`. A class such as `text-title-medium` sets size, line height, spacing and weight together. Most screens need three or four of them.

Google's baseline font is Roboto. This system uses Google Sans, as Google's own products do. Change `--font-brand` and `--font-plain` to use another.

## Shape

| Class | Corner | Common use |
| --- | --- | --- |
| `rounded-xs` | 4px | Text fields |
| `rounded-sm` | 8px | Chips, tiles to pick, and buttons while pressed |
| `rounded-md` | 12px | Cards |
| `rounded-lg` | 16px | Larger cards, floating buttons |
| `rounded-xl` | 28px | Dialogs and sheets |
| `rounded-full` | Full | Buttons, switches |

`rounded-lg-increased` (20px), `rounded-xl-increased` (32px) and `rounded-2xl` (48px) are for bigger, more expressive shapes.

## Motion

Motion uses springs in two kinds, each `fast`, `default` or `slow`:

- **Spatial**, for anything that moves, resizes or changes shape: `duration-(--duration-spatial-fast) ease-spatial-fast`.
- **Effects**, for color and opacity: `duration-(--duration-effects-default) ease-effects-default`. Transitions use this unless told otherwise.

Use `fast` for small controls, `default` for something like a sheet, and `slow` for a whole screen. Spatial motion turns off for people who ask for less.

## States

Add the `state-layer` class to anything clickable. It gives hover, focus and press their tints, and Material's focus ring.

## Layout

Spacing follows a 4px grid. Breakpoints are Material's window sizes: `medium:` (600px), `expanded:` (840px), `large:` (1200px) and `extra-large:` (1600px).

## How Rua dos Azulejos uses it

The street is the system's working example.

- Its controls are the system's components, in a `Scheme` that follows the light: the light scheme by day and at golden hour, the dark one in the blue hour and at night. The street's scenery has its own colors, which come from photographs.
- The sound desk is in the dark scheme at any hour, with one color for each layer of sound.
- Cards, the form and sheets are `surface-container-low` with `rounded-xl`. The bar that floats over the street is `surface-container`, as Material's floating toolbar is.

Take what Material provides first. A prototype can diverge on purpose, where it makes a meaningful difference. Rua does in four places. The overview shows the first three beside Material's own:

- Its sliders are the `compact` size, which Google doesn't publish. They're lighter over the street, and the sound desk has many in view at once.
- The street's bar is 52px tall where Material's floating toolbar is 64px, so more of the street shows. Its buttons keep their full 40px.
- Buttons straight on a photo, such as Tour the street, are white on `scrim`. A Material button there would compete with Design your house.
- On a phone, the bar wraps onto two rows, so every control stays in reach.

## Where it came from

- Type, shape, elevation, motion, states and component sizes: [Material Web](https://github.com/material-components/material-web) 2.5.0, design system version 34.0.21, `tokens/versions/latest`, taken in December 2026. Springs are drawn as CSS curves from Google's stiffness and damping.
- Color: the palettes in Chrome's source, [`ref_color_mixer.cc`](https://source.chromium.org/chromium/chromium/src/+/main:ui/color/ref_color_mixer.cc), at the tones Material gives each role. The surface containers, `surface-dim` and dark's `surface-bright` aren't in that file, or in any source we found, so check them first if Google publishes a set.
- Icons: [Material Symbols](https://fonts.google.com/icons), rounded, weight 400. Filled icons aren't included.
- Components are written for this studio from Google's component tokens and guidelines. They aren't Google's code.

Not here yet: Card, Dialog, Menu, Navigation and the rest of Material's components, and the high-contrast color sets.

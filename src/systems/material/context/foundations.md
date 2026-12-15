---
title: Foundations
description: What each part of the Material 3 theme is for, how a prototype sets its own colors, and where the values came from.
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

### A prototype's own colors

The theme carries Material's baseline purple. To give a prototype its own colors, set the roles again on its outermost element:

```css
.root {
  --primary: #0b57d0;
  --color-on-primary: #ffffff;
  --color-primary-container: #d3e3fd;
}
```

In CSS, every role is `--color-<role>` except `--primary` and `--secondary`. Set a role and its pair together, and set them for dark mode too, or for both modes if the prototype always looks the same. [Material Theme Builder](https://material-foundation.github.io/material-theme-builder/) makes a full set from one color.

## Type

Fifteen styles: `display`, `headline`, `title`, `body` and `label`, each `large`, `medium` or `small`. A class such as `text-title-medium` sets size, line height, spacing and weight together. Most screens need three or four of them.

Google's baseline font is Roboto. This system uses Google Sans, as Google's own products do. Change `--font-brand` and `--font-plain` to use another.

## Shape

| Class | Corner | Common use |
| --- | --- | --- |
| `rounded-xs` | 4px | Text fields |
| `rounded-sm` | 8px | Chips, and buttons while pressed |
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

## Where it came from

- Token values: [Material Web](https://github.com/material-components/material-web) 2.5.0, design system version 34.0.21, `tokens/versions/latest`, taken in December 2026. Springs are drawn as CSS curves from Google's stiffness and damping.
- Icons: [Material Symbols](https://fonts.google.com/icons), rounded, weight 400. Filled icons aren't included.
- Components are written for this studio from Google's component tokens and guidelines. They aren't Google's code.

Not here yet: Slider, Card, Chip, Dialog, Menu, Navigation and the rest of Material's components, and the high-contrast color sets.

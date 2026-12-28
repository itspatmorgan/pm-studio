# UADS system instructions

UADS is the Unknown Arts Design System, and Paper, the new itspatmorgan.com, is its first look. Read [Design](context/design.md) before drawing or laying out anything with it, [itspatmorgan.com](context/site.md) before changing one of its pages or its words, and [How the site is made](context/making.md) before adding a figure.

- Use the tokens by name: `bg-(--stock)`, `text-(--pen)`, `border-(--line)`. Sand is always a surface on paper, never a thin line.
- Take type from the [Type](components/type/type.md) class names rather than setting a font or a size, and controls from [Button](components/button/button.md). Space comes from `--section`, `--item`, `--apart` (between things that each carry a lot) and `--opening`.
- Give every figure a [caption](components/figure/figure.md) that names what is on screen. Never write an instruction.
- Sites install UADS, so its components import nothing from Studio (`#studio/*`, `@module/*`). Read a link or a popup's container from [Provider](components/provider/provider.md); only `system.ts`, `intro.tsx` and `.examples.tsx` files may use Studio.
- Shared code lives in `kit/` (`@unknown-arts/kit`); Patrick's own parts, such as the case study demos, in `personal/` (`@itspatmorgan/personal`). Both are UADS's to change. Put nothing in `kit/` that only one site could use.

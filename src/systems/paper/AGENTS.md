# Paper system instructions

Paper is the design system for the new itspatmorgan.com. Read [Design](context/design.md) before drawing or laying out anything with it, and [How the site is made](context/making.md) before adding a figure.

- Use the tokens by name: `bg-(--stock)`, `text-(--pen)`, `border-(--line)`. Sand is always a surface on paper, never a thin line.
- Take type from the [Type](components/type/type.md) class names rather than setting a font or a size, and controls from [Button](components/button/button.md). Space comes from `--section`, `--item`, `--apart` (between things that each carry a lot) and `--opening`.
- Give every figure a [caption](components/figure/figure.md) that names what is on screen. Never write an instruction.
- The products’ demos come from `@itspatmorgan/kit` at a fixed commit. Don’t change the kit or move its pin; a change to a demo waits until UADS owns that code.

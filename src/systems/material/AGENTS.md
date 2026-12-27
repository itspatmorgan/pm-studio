# Material 3 system instructions

This system is the base for prototypes built on Google's Material 3. Read [Foundations](context/foundations.md) before building with it: what each token family is for, how to put part of a page in light or dark, and what's here so far.

Use its components and role names (`bg-surface-container`, `text-on-surface-variant`, `text-headline-small`, `rounded-xl`) rather than raw values. Don't set a color role in a prototype: use `Scheme` for light or dark, and change the scheme itself in `styles/theme.css`. Draw icons with `Icon` and a Material Symbol's name.

Join class names with `cn` from `libraries/class-names`, not the one in `#studio/runtime`, which mistakes `text-label-large` for a color.

Values come from Google's published tokens, except where Foundations says otherwise. When adding a component, take its measurements from Material Web's tokens for it (`tokens/versions/latest/sass/_md-comp-<name>.scss`), name that source in the file, and follow [m3.material.io](https://m3.material.io) for behavior and wording. Add one when a prototype needs it, not ahead of time.

In a prototype, use what Material provides first, lightly customized. A prototype can diverge on purpose where it makes a meaningful difference. Build and explain the divergence in the prototype. This system describes only what it provides to any prototype, so nothing in it names one or records how one differs.

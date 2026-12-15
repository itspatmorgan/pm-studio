# Material 3 system instructions

This system is the base for prototypes built on Google's Material 3. Read [Foundations](context/foundations.md) before building with it: what each token family is for, how a prototype sets its own colors, and what's here so far.

Use its components and role names (`bg-surface-container`, `text-on-surface-variant`, `text-headline-small`, `rounded-xl`) rather than raw values. Draw icons with `Icon` and a Material Symbol's name.

Join class names with `cn` from `libraries/class-names`, not the one in `#studio/runtime`, which mistakes `text-label-large` for a color.

Every value comes from Google's published tokens. When adding a component, take its measurements from Material Web's tokens for it (`tokens/versions/latest/sass/_md-comp-<name>.scss`), name that source in the file, and follow [m3.material.io](https://m3.material.io) for behavior and wording. Add one when a prototype needs it, not ahead of time.

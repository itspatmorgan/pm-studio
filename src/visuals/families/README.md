# This studio's families

The kinds of visual this studio makes, beyond what Visuals ships with (`src/modules/visuals/families/`). Only Admins
change this folder.

- **Edit a built-in kind:** copy its file here under the same name, then change its fields or its recipe. Leave a field
  out to keep the built-in one; leave the recipe out to keep the built-in recipe.
- **Turn one off:** a file with the same name holding only `off: true` between the `---` lines.
- **Add a kind:** a new file, such as `launch-graphic.md`, with `label`, `short`, `formats` and `description`, then its
  recipe.
- **Go back to the built-in:** delete this studio's file.

Kinds of visual on the Visuals page shows each one, where it comes from, and its recipe, and Edit and New kind there
make these files for you.

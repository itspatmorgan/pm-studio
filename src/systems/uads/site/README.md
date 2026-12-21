# For sites

What a site that installs UADS needs beyond its components, since there's no Studio around it:

- `tailwind.css`: import it after `tailwindcss` and `styles/theme.css`. It holds dark mode as Studio sets it (the nearest `data-color-mode`) and the Tailwind theme Studio builds from UADS's tokens, so the utilities in UADS's components mean the same on the site. It's generated: when a token is added to or removed from `styles/theme.css`, write it again with `themeAdapter` from Studio's `src/platform/node/lib/tailwind-theme.js`, given UADS's inventory (`inventories()` in `src/platform/node/build/vite-css-plugin.js`), with the dark variant from `src/platform/app/styles.css` above it. Changing a token's value needs nothing.
- `transitions.css`: import it after `tailwind.css`. Pages give way to each other with a short fade, the next one settling 6 px into place, while the site's head (`SiteShell`'s header, named `site-head`) holds still. It uses the browser's cross-document view transitions, so it needs no script; browsers without them, and anyone who asks for reduced motion, change pages at once.
- Its hosted files: a site serves them from the public shelf. itspatmorgan.com does this with a Vite plugin (`scripts/hosted-media.mjs` there) that turns an import of a file in a `hosted-media/` folder into its address on the public shelf (its `released` address in `media.json`), and fails the build for a file that isn't released. See Media's README, Public shelf.

A page sits inside an element with the `paper-theme` class and a `data-color-mode` of `light` or `dark`, usually `<html>`. Links are anchors and popups attach to `document.body` unless the site passes a `UadsProvider`.

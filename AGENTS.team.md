# Team guidance

This is Patrick's personal studio, and it doubles as the lab for Design Studio ([itspatmorgan/design-studio](https://github.com/itspatmorgan/design-studio)).

- Bigger or more experimental Design Studio features start here, built and used with Patrick's real content, especially when testing them needs new content of his own.
- Prefer team-owned paths (`src/modules/`, `src/systems/`) for experiments so taking a new Design Studio release stays clean. Change upstream-owned paths only when the experiment needs it, and say so in the PR.
- Once an experiment holds up on real work, package it and propose it upstream as a Design Studio PR, generalized for the range of people and teams who use the open-source version: no Patrick-specific content, names, or settings.
- Not everything goes through the lab. Higher-certainty features are built directly in Design Studio, and platform bugs are fixed there first, then arrive here with the next release.

## Lab changes to the platform

[`UPSTREAM.md`](UPSTREAM.md) lists every change this studio carries to upstream-owned paths, grouped into packages in the order to propose them, and what stays here. Read it before merging a Design Studio release, changing a platform file, or proposing something upstream, and update it in the same change.

Platform code, comments and documents name no team module (Visuals, Media, Screens, Film, Functions) and nothing about Patrick's content. When the platform needs to know something a module decides, add a declaration to the module contract (`src/platform/context/modules.md`) instead of naming the module.

## PM Studio's own identity

PM Studio carries Design Studio's new mark (a braille D with a cursor, UADS's `StudioMark`), not Patrick's P, which is itspatmorgan.com's. It's in the navigation (`src/platform/app/shell/Logo.tsx`), hidden in Home's grid (`src/platform/app/pages/home/MarkGrid.tsx`), and in the browser icons, through the platform's documented swap points: `public/favicon.svg`, `favicon.ico` and `apple-touch-icon.png`, linked from `src/index.html` with `?v=3` so browsers that cached Design Studio's icon fetch the new one (raise it when the icon changes again). Center the mark on the square its pixels make and let the cursor hang out of it; centering its whole outline looks off. Its tile is the inverse of itspatmorgan.com's (light in light mode, dark in dark), so the two read as a pair but stay apart in a tab or bookmark list. Keep these when merging a Design Studio release. Design Studio's own product art (`public/brand/`, `public/images/design-studio-*`) is left as it is.

---
title: Website library
description: What was ported from itspatmorgan.com and how it was adapted to Studio.
---

Website began as Design Studio's Marketing starter and was renamed and rebuilt from itspatmorgan.com on 2026-11-01.

## Included

- **Theme:** colors, the base radius, and motion tokens come from the kit's `tokens.css`, the file the site imports, which `styles/theme.css` imports as written. Studio fits its `:root` and `.dark` rules to the theme boundary and reads the tokens from the fitted result (`cssFitting: 'fit'`), so nothing is copied. Type sizes, spacing, and widths are Tailwind's defaults, limited to the steps the site and its labs use.
- **Fonts:** Geist and Geist Mono as packages; Geist Pixel Square as `assets/fonts/GeistPixel-Square.woff2`.
- **Images:** the `debut` card textures, used by the `.texture-bg` class.
- **Button:** the site's shadcn base-nova button (`src/components/ui/button.tsx`).
- **Site shell:** `PageLayout.astro` with the Sidebar, Header, MobileNav, PageHeader, and Footer, rewritten in React. Links render through a `renderLink` prop so prototypes can navigate between their own pages; the theme toggle flips the theme boundary rather than `<html>`.
- **Pixel wave text:** `src/components/PixelWaveText.astro` and `src/scripts/pixel-wave.ts`, rewritten in React; the helpers return cleanup functions.
- **Logo:** the four-pixel mark and its hover interactions (`src/components/layout/Logo.astro`, rewritten in React).
- **Shared site pieces:** Badge, Print photo, Project card (with each case study's live visual), Article list item, Kind words, Section header, and Media row, extracted from the site's pages and components.
- **Added on 2026-12-21, from `c29a77f`:** Newsletter card (`NewsletterCard.astro`), Contact links (`ContactLinks.astro`), Studio feed (`studio-feed/StudioFeedRow.astro`, `StudioFeedVisual.astro` and `src/scripts/studio-feed.ts`), and Link card (`LinkCard.astro`, `LinkList.astro`), with their `<style>` blocks in `styles/site/`. The site shell's navigation follows the site's: Studio feed after Work, Design Studio last, and no Lab. `SiteShell`'s `bare` stands in for `BaseLayout`, the Links page's frame.
- **Pattern engine:** the WebGL pattern engine, `PatternCanvas`, `PatternArt` (an article's art) and the article art helpers, re-exported from the kit (see below). It draws every article's art; Pattern Engine, its editor, is its own prototype. The Unknown Arts mark (`UAMark`) comes from the kit through Logo.
- **Theme hooks:** `useDark`, `useReduced`, and `usePhone`, imported from `@itspatmorgan/kit` (see below).
- **Case study scenes and demos:** the scene player and stages (`case-study`), and the Sublime, query builder, expansion, Design Studio and Studio case demos, all from the kit. `CaseStudyPage` and `Slide` port `CaseStudyLayout.astro` and `Slide.astro`.
- **Design Studio landing styles:** `styles/site/ds-landing.css`, from the `<style>` block of `src/pages/design-studio.astro`.
- **Tabs and Tooltip:** kept from the Marketing starter and restyled by the new tokens. The site has no equivalent yet.
- **Prose:** the site's `.prose` rules, rewritten as plain CSS under the theme class and renamed `.site-prose`, because Studio's Tailwind setup generates @tailwindcss/typography styles for any system using the class name `prose`.
- **Libraries:** Hugeicons (`libraries/icons`), Motion (`libraries/motion`), and html-to-image (`libraries/html-to-image`). IBM Plex Mono and Comic Neue are package fonts for the expansion and Studio case demos.

## Kit

The scene player and stages (`case-study`), the case study and Design Studio demos (`sublime`, `query-builder`, `expansion`, `design-studio`, `studio-case`), the pattern engine, and the theme hooks come from `@itspatmorgan/kit`, the package the site's pages imported from its `packages/kit`. `kit/` holds it exactly as the site ran it: its `package.json`, `README.md` and `src/` at site commit [`9507900e`](https://github.com/itspatmorgan/itspatmorgan.com/tree/9507900e779c815fb3a1e1787a3752dc1231679b/packages/kit), unchanged through the last deploy before the redesign. `package.json` installs it with `file:./kit`, so imports read as they do on the site, and pnpm copies it into `node_modules` like any package: Studio fits each stylesheet a kit component imports to the Website theme when it bundles it, as it does for other installed packages. The system's own components and the prototype's pages use some kit classes directly, so `styles/theme.css` imports those stylesheets too, the same ones the site's pages import.

The kit is frozen. One change from the site's copy: the README's link to the site's kit rules points at that file on GitHub, at the same commit, since the file isn't in the studio. It records what the site ran, and the redesign removes `packages/kit` from the site's repository, so there's nothing to sync it from. Fix nothing in it: if a page here needs different behavior, adapt it in the page or the system's own component and record the adaptation below. Until 2026-12-21 the system installed the kit from the site's repository at that commit; it moved here so the record depends on nothing outside the studio. UADS (once Paper) took its own copy too, split into its shared kit and Patrick's own parts; this one stays as the site ran it.

## Adaptations

- The site toggles dark mode with `.dark` on `<html>`; Studio uses `[data-color-mode="dark"]` on the theme boundary.
- The site's `@theme inline` color aliases are generated by Studio from the semantic names, so components use `var(--secondary)` rather than `var(--color-secondary)` in custom CSS.
- Logo styles live in `styles/theme.css` under the theme class, and its keyframes are prefixed `website-theme-`. They predate fitting; new ports can be written as the site writes them.
- The site's button drops its `dark:` overrides here, because Studio's dark tokens already supply those values.

- Page styles the site writes in `<style>` blocks became files under `styles/site/`, imported by `styles/theme.css` as written. Studio fits them to the theme like any other imported CSS. One change: on the site, Astro's scoped styles outrank the kit's, so a rule here that overrides a kit stylesheet names its base (`.cs-hero.ds-hero`, `.cs-stage.sc-lesson`) to win on specificity rather than on load order.
- `system.ts` declares `origin: null`: credit comes from the libraries list instead. shadcn/ui is credited on Button, Badge, Tabs, and Tooltip, and itspatmorgan.com on everything ported from the site. Add a new component's slug to the right library's `components`.
- Internal component files start with `_`, so the Systems pages list one documented entry per folder; each folder's `index.ts` is its public surface.
- `useDark` follows the theme boundary's `data-color-mode`, not `.dark` on `<html>`. Article art and the Studio feed use it.
- Home's dot halo (`src/scripts/hero-dots.ts`) is the prototype's `_components/hero-dots.ts`: it takes the hero element and its canvas class from Home's CSS module, reads the theme from the boundary, and returns a cleanup.
- The Design Studio page's star count is the number the site showed on 2026-12-21, not a request to GitHub.
- `StudioQuote`, `StudioPress`, and `StudioLesson` are the site's Astro components rewritten in React, with their styles in `styles/site/studio-case-astro.css`.

The shadcn MIT notice is retained in `LICENSE`.

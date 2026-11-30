# Studio system

Studio supplies Design Studio's application components, theme, and writing conventions. Prototype runtime code cannot import this application toolkit.

Read `AGENTS.md` and [writing context](context/writing.md) for Studio interface work. Components and their API pages live in `components/`; theme implementation lives in `styles/`.

Platform operating context and skills belong to the [platform](../../README.md). Design-system authoring procedures belong to the [Systems module](../../modules/systems/README.md). Studio currently has no specialized system skills.

`components.json` records this system’s upstream shadcn choices. It does not capture all authored theme or component adaptations. System folders are not independent CLI projects; follow the [Systems configuration contract](../../modules/systems/README.md#structure) for isolated generation.

## Tokens beyond shadcn's defaults

Studio's theme starts from shadcn/ui's and adds what dense, animated interface work needs, so modules use names instead of one-off values:

- **Motion.** `--ease-emphasized` for something that travels or arrives, and durations named by what moves: `--transition-duration-instant` (100ms, menus and popups), `-quick` (150ms, feedback), `-moderate` (250ms, fades), `-slow` (450ms, an element travelling), `-slower` (700ms, entrances). They work as utilities (`ease-emphasized`, `duration-slow`); script animations read them with `getComputedStyle`, as Visuals' board does.
- **Type.** `text-2xs` (11px) for labels in dense panels, `text-compact` (13px) for compact body text in navigation, tables and tags, and `text-4xl` (38px) for the front page's greeting. Page titles are `text-2xl` on an index and `text-3xl` on a document.
- **Density.** The `xs` Toggle, and the `icon-2xs` Button (20px) beside the existing `xs` and `icon-xs` sizes.
- **Depth.** `shadow-xl` for something lifted off the page, `shadow-2xl` for something floating over it, `rounded-3xl`, and `backdrop-blur-sm` and `-lg`.

The `transition-duration` family is one of the theme names Studio turns into utilities ([tailwind-theme.js](../../node/lib/tailwind-theme.js)). Add a token here before reaching for an arbitrary value a second time.

## Platform brand assets

The navigation uses the unboxed mark in [Logo.tsx](../../app/shell/Logo.tsx). External placements use the square tiles below. Both tile variants share a 64-unit square, a 14-unit corner radius, and a mark occupying about 56% of the width. The mark is centered vertically and shifted 1 unit right of geometric center to balance its heavier left side. Preserve the complete square and optical offset when resizing; do not crop to the mark.

| Placement | Asset | Size |
| --- | --- | --- |
| Light surface | `public/brand/design-studio-light.svg` and `.png` | SVG and 512 × 512 PNG |
| Dark surface | `public/brand/design-studio-dark.svg` and `.png` | SVG and 512 × 512 PNG |
| Browser tab | `public/favicon.svg` | Adapts its tile and mark to the browser color scheme |
| Browser fallback | `public/favicon.ico` | 16, 32, and 48 px |
| Apple touch icon | `public/apple-touch-icon.png` | 180 × 180 |
| Open Graph, Twitter, and light README | `public/images/design-studio-social.png` | 1200 × 630 |
| Dark sharing placement and dark README | `public/images/design-studio-social-dark.png` | 1200 × 630 |
| GitHub repository social preview | `public/images/design-studio-github.png` | 1280 × 640 |
| Product screenshots | `public/images/design-studio-product-light.jpg` and `design-studio-product-dark.jpg` | 1280 × 720 |
| README header image | `public/images/design-studio-readme-share.jpg` | 1200 × 630 |

The editable sharing artwork is [social-card.html](assets/brand/social-card.html). Open it from the repository with dependencies installed. It uses the local Geist font and the public logo tiles. Render at 1200 × 630, wait for fonts and images, and export the light and dark PNGs using the respective browser color schemes. Export the light render as a compressed JPEG when a smaller alternative is needed. The README selects the matching social card and product screenshot with `<picture>`, falling back to light. The default external sharing image stays light because link previews do not select artwork by the viewer's theme.

For GitHub, fit the light social card into 1280 × 640 without cropping or stretching, using its background color for the remaining horizontal margin. Upload it through the repository's **Settings → General → Social preview**; changing the README does not update that setting.

Product screenshots show the supplied Echo app sample with Studio navigation visible. Recapture the working inbox in both themes after relevant interface changes. Remove hover tooltips and open menus, wait for fonts and preview content, and keep the real interface intact. These screenshots are documentation and marketing assets, not per-prototype link previews.

When changing the mark, update the navigation paths and public tile SVGs together, then regenerate the raster icons and sharing images. See [Publishing](../../context/publishing.md#social-link-previews) for the metadata and public URL setup.

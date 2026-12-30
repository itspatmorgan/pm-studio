# UADS

The Unknown Arts Design System: what Unknown Arts properties are built from. It is designed here, in the studio, and each site installs it at a pinned commit, so a design reaches production only when that pin moves. Its first look is **Paper**, the new itspatmorgan.com: two inks, two stocks of paper, and figures made to be used. It replaces the [old Website](../website/README.md) system for new work on the site; Website stays as the record of the site before the redesign.

- [Design](context/design.md): what the brand stands for, and the rules that follow.
- [itspatmorgan.com](context/site.md): who the site is for, and how it shows work and speaks.
- [How the site is made](context/making.md): what this system, its visuals and the prototype each hold.
- `components/`: the parts of a page, and the figures. [Provider](components/provider/provider.md) is how a host passes in its links and where popups attach, so nothing here imports from Studio.
- `styles/theme.css`: the inks, stocks, type and spacing. The kit's tokens load first, since the products' demos need them.
- `assets/`: Newsreader (OFL), the portrait and the signature. `assets/film/look.css` is how videos made in it look ([Videos](../../modules/film/README.md)). `assets/hosted-media/` holds the street, the pattern stills and the Listening Room videos, kept by [Media](../../platform/modules/media/README.md) and released to the public shelf: each file's `media.json` entry has its `released` address at media.itspatmorgan.com, which a site uses in place of the file.
- `kit/` (`@unknown-arts/kit`): shared code any Unknown Arts site runs: the theme hooks, the case study scene player, the pattern engine, the Unknown Arts mark and the color tokens. It began as itspatmorgan.com's `packages/kit` (commit `9507900e`) and is now owned here; change it freely.
- `personal/` (`@itspatmorgan/personal`): what belongs to Patrick's site rather than to UADS, kept beside it because it is designed here: the case study demos, built on the kit.

Both are declared with `file:`, so a site that installs UADS gets them, and linked to their folders here (`overrides` in `pnpm-workspace.yaml`), so an edit shows at once. Studio fits their stylesheets to the theme as it does for [any system's own packages](../../platform/modules/systems/context/libraries.md#a-systems-own-packages). Nothing in the studio installs from the site's repository.

## What a site gets

Everything a page is built from: tokens, type and fonts (`styles/theme.css`, `assets/fonts`), the page parts and figures in `components/`, `kit/` and `personal/`. Studio's own files stay in the studio: `system.ts`, `intro.tsx`, each component's `.md` and `.examples.tsx`, `skills/` and `context/`. A site wraps nothing: links are anchors and popups attach to `document.body` unless it passes a `UadsProvider`.

Still in UADS that belongs to Patrick's site, to move into `personal/` as the site's rebuild needs them: the portrait and signature (`components/portrait`, `components/signature` and their assets), the essay list (`components/essay-timeline/essays.ts`), and the demo wrappers (`sublime`, `query-builder`, `expansion`, `studio-case`, `design-studio`, `work-card`), which keep their documentation pages here meanwhile.

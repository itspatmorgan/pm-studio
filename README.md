<a href="https://studio.itspatmorgan.com/">
  <img src="public/images/pm-studio-share.jpg" alt="PM Studio, Patrick's personal prototype sandbox: Pattern Engine, ADÉ and Rua dos Azulejos.">
</a>

# PM Studio

Patrick Morgan's personal studio: where he prototypes, makes the visuals for his work and writing, and tries out what comes next for [Design Studio](https://github.com/itspatmorgan/design-studio). It's an instance of Design Studio, the open-source prototype sandbox he makes, and it's published at **[studio.itspatmorgan.com](https://studio.itspatmorgan.com/)**.

## What's here

- **Prototypes** in `src/prototypes/`: the redesign of itspatmorgan.com and the explorations that led to it, Rua dos Azulejos, Pattern Engine, Pixel Mark, Tide, and maps of Design Studio and the current itspatmorgan.com.
- **Visuals** in `src/visuals/`: projects of brand and creative visuals (case study scenes, feature art, project cards, identity), each drawn at the formats it's used in and exported from here.
- **Systems** in `src/systems/`: Website, the design system of [itspatmorgan.com](https://itspatmorgan.com), is the default; Paper is the one its redesign is built with; Material is there to test against.

## A lab for Design Studio

PM Studio is where Design Studio features are proven before they're offered to everyone else. Bigger or more experimental ideas are built here first, used on real work, and once they hold up, generalized and proposed upstream as a Design Studio pull request. Higher-certainty features and platform bug fixes go straight to Design Studio and arrive here with the next release, which is merged into this repository like any team's copy.

So this studio differs from Design Studio on purpose. The main differences:

- **Team modules** in `src/modules/`: **Visuals** (brand and creative visuals in projects, with formats, versions and export), **Media** (large files kept in a private bucket instead of Git), **Screens** (live frames of the studio's own pages, for mapping its journeys) and **Functions** (server code for prototypes, such as calling a model with a secret key).
- **Immersive**: any page can fill the window with the studio folded into one mark, for showing work to people meeting it for the first time.
- **Share cards**: a link to a prototype or visual shows that item's own title and picture, and the studio has its own card.
- **Covers**: Prototypes and Systems cards show a picture of the work.
- **Patrick's mark**: the four-pixel P replaces Design Studio's logo in the rail and the favicons.
- **Deployment**: a GitHub Actions workflow rather than Cloudflare's Workers Builds, so the build can pull hosted media (below).

Every change to Design Studio's own files, why it's here and whether it's meant for upstream is listed in [`AGENTS.team.md`](AGENTS.team.md), which is the record to review when taking a new release.

## Working in it

Open the folder in a coding agent and ask for what you want; the agent follows [`AGENTS.md`](AGENTS.md). Node 24 and pnpm are pinned in `mise.toml`.

```bash
pnpm install
pnpm dev      # the studio at localhost
pnpm build    # checks and the published build in dist/
```

## Publishing

Pushes to `main` publish to [studio.itspatmorgan.com](https://studio.itspatmorgan.com/) on Cloudflare Workers, and each pull request gets its own preview link. [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) pulls hosted media, builds, and deploys with [`wrangler.jsonc`](wrangler.jsonc); it needs the `CLOUDFLARE_API_TOKEN` secret, described at the top of the workflow.

## Design Studio

For how the studio itself works, see Design Studio's own documentation rather than a copy here:

- [Design Studio](https://github.com/itspatmorgan/design-studio) and its [product page](https://itspatmorgan.com/design-studio)
- [Manual](src/platform/modules/documentation/pages/index.md), [Modules](src/platform/context/modules.md), [Ownership and updates](src/platform/context/ownership.md) and [Publishing](src/platform/context/publishing.md), as of the release this copy is on
- [Changelog](CHANGELOG.md)

## License

[MIT](LICENSE), as Design Studio is. Includes [Flexoki](https://stephango.com/flexoki) by Steph Ango (MIT) and [Pragmatic drag and drop](https://atlassian.design/components/pragmatic-drag-and-drop) by Atlassian (Apache-2.0).

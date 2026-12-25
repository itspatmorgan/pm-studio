# Website (old) instructions

This system is the record of itspatmorgan.com as deployed on 2026-12-21: its pages, page templates, and shared pieces. Read [Design](context/design.md) for the site's principles and styling rules, and [Library](context/library.md) for what was ported from the site and how. [Curation](context/curation.md) records the source, decisions, and open gaps.

Use Website's components, Hugeicons through `libraries/icons`, and the theme tokens in `styles/theme.css`. Motion and image export come from `libraries/motion` and `libraries/html-to-image`. Do not add a second icon library or expand the token inventory without a reason. Keep Base UI popups in the shared themed portal container.

Website is the record of the site before its redesign; new work on the site uses [UADS](../uads/AGENTS.md). It matches the site's repository at commit `c29a77f`, and nothing syncs it any more: fix only what was ported wrongly, checked against that commit (`git show c29a77f:<path>` in the sibling checkout at `../itspatmorgan.com`) or the archive's screenshots, keeping the site's values exactly and noting any adaptation in the library record. `kit/` is the site's shared package as the site ran it: frozen, so never edit it; adapt around it and record the adaptation.

Site pages wrap their content in `SiteShell` and link with `SiteLink` and site paths (`/work/expansion`); each prototype maps those paths to its own pages through the shell's `renderLink`. Interactive pieces read the theme through `useDark`, `useReduced`, and `usePhone` from `theme-hooks`.

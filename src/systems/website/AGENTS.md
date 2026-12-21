# Website system instructions

This system prototypes itspatmorgan.com: its pages, page templates, and Lab experiments. Read [Design](context/design.md) for the site's principles and styling rules, and [Library](context/library.md) for what was ported from the site and how. [Curation](context/curation.md) records the source, decisions, and open gaps.

Use Website's components, Hugeicons through `libraries/icons`, and the theme tokens in `styles/theme.css`. Motion and image export come from `libraries/motion` and `libraries/html-to-image`. Do not add a second icon library or expand the token inventory without a reason. Keep Base UI popups in the shared themed portal container.

Website is the record of the site before its redesign; new work on the site uses Paper. The site's repository at `../itspatmorgan.com` (a sibling checkout) is the source of what it records. When porting from it, keep its values exactly and note any adaptation in the library record. To refresh content from the site, follow [sync-from-site](skills/sync-from-site/SKILL.md). `kit/` is the site's shared package as the site ran it: frozen, so never edit it; adapt around it and record the adaptation.

Site pages wrap their content in `SiteShell` and link with `SiteLink` and site paths (`/work/expansion`); each prototype maps those paths to its own pages through the shell's `renderLink`. Interactive pieces read the theme through `useDark`, `useReduced`, and `usePhone` from `theme-hooks`.

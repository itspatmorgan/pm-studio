---
studioId: 0d3eny3z2a9rgb1w
title: Cutover map
---

# Cutover map

Every address itspatmorgan.com serves at commit `c29a77f`, the version deployed on 2026-12-21, with the view that records it here and what the new edition (the [itspatmorgan.com redesign](/prototypes/q7s1y5bs2efbmad8/artifacts/eraqz1r5kvftbfjp) prototype) has for it. Decisions come from the [migration plan](https://claude.ai/artifact/34zm5q8aKNCYjq8vTE285W) as of 2026-12-21; an open question says so. Before merge, the kept addresses become the list `check:site` tests.

The record is the views in this prototype and the [screenshots of the live site](./archive-2026-12/live-site.excalidraw), taken the same day.

## Pages

| Address | Record | New edition |
| --- | --- | --- |
| `/` | [Home](./home.tsx) | [Home](/prototypes/q7s1y5bs2efbmad8/artifacts/eraqz1r5kvftbfjp) |
| `/about` | [About](./about.tsx) | [About](/prototypes/q7s1y5bs2efbmad8/artifacts/eetnt50c8jmcz957) |
| `/work` | [Work](./work/work.tsx) | [Work](/prototypes/q7s1y5bs2efbmad8/artifacts/t8xta0xmfn90ds57) |
| `/work/sublime-agents` | [Sublime agents](./work/sublime-agents.tsx) | Retired 2026-12-22: redirects to its row on [Work](/prototypes/q7s1y5bs2efbmad8/artifacts/t8xta0xmfn90ds57) |
| `/work/query-language` | [Query language](./work/query-language.tsx) | Retired 2026-12-22: redirects to its row on [Work](/prototypes/q7s1y5bs2efbmad8/artifacts/t8xta0xmfn90ds57) |
| `/work/design-studio` | [Design Studio case study](./work/design-studio.tsx) | Retired 2026-12-22: redirects to its row on [Work](/prototypes/q7s1y5bs2efbmad8/artifacts/t8xta0xmfn90ds57) |
| `/work/expansion` | [Expansion](./work/expansion.tsx) | Retired 2026-12-22: redirects to its row on [Work](/prototypes/q7s1y5bs2efbmad8/artifacts/t8xta0xmfn90ds57) |
| `/design-studio` | [Design Studio](./design-studio.tsx) | [Design Studio](/prototypes/q7s1y5bs2efbmad8/artifacts/01w99kx8sxvhv9ca) |
| `/design-studio/agent.txt` | The Design Studio view's Agent mode (`_data/design-studio-agent.ts`) | Kept as is: Design Studio's setup prompts link to it. The new page's guide is `_data/agent-guide.ts`. |
| `/studio` | [Studio feed](./studio.tsx) | Open question: no page yet. If it goes, redirect it. |
| `/writing` | [Writing](./writing/writing.tsx) | [Writing](/prototypes/q7s1y5bs2efbmad8/artifacts/vfat5bv7rvxbjkzk) |
| `/writing/<id>` | [Article](./writing/article.tsx), with a sample; all 193 in `_data/writing.ts` | [Article](/prototypes/q7s1y5bs2efbmad8/artifacts/xqq9chpa0h15hx0a), at the same 193 addresses |
| `/community` | [Community](./community.tsx) | Folded into [About](/prototypes/q7s1y5bs2efbmad8/artifacts/eetnt50c8jmcz957); likely a redirect there |
| `/colophon` | [Colophon](./colophon.tsx) | [Colophon](/prototypes/q7s1y5bs2efbmad8/artifacts/8kee0r2cha41r7m1) |
| `/links` | [Links](./links.tsx) | Open question: keep a page or redirect. The LinkedIn and X bios point here, so it needs an answer before cutover. |
| `/style-guide` | Not recorded: an internal page, superseded by the systems here | Likely retired, with a redirect: the studio holds the system |
| `/design-studio-demo/` | Not recorded: a build of Design Studio the site deploys inside itself | Kept: Design Studio's docs link to it |
| `/design-studio-starter/*` | Not recorded: older Design Studio links | Kept, through the 404 page |
| 404 | Not recorded | Kept, since it lets the demo's deep links and the starter links load |
| `/writing/rss.xml`, sitemap, `robots.txt` | None today | New at launch |

The new edition also has a page the old site had no address for: [Principles](/prototypes/q7s1y5bs2efbmad8/artifacts/d2tyfv5vnc1cke4n).

## Essays

The site lists 193 essays at `/writing/<id>`, 27 of them featured; each one's id is its address. They keep these addresses, as Markdown in the site's `src/content/writing`, and their canonical home stays Unknown Arts on Substack: each essay names its Substack post as canonical, and the article footer says where it was first published.

## Redirects the site already serves

From `public/_redirects`. The new site keeps them, query strings included.

| From | To |
| --- | --- |
| `/lab`, `/lab/` | `/studio` |
| `/lab/pattern-engine` | Pattern Engine in Studio (`studio.itspatmorgan.com/prototypes/vjwrvf5t8z1cbwy3/artifacts/tc3b4fm8y98jv6nx`), with the query string, so an article's settings still open |
| `/lab/pixel-wave` | Pixel wave text in Studio (`studio.itspatmorgan.com/systems/v4576ka1mbpbqdp1/components/pixel-wave-text`) |
| `/lab/pixel-mark` | Logo in Studio (`studio.itspatmorgan.com/systems/v4576ka1mbpbqdp1/components/logo`) |
| `/lab/*` | `/studio` |

If `/studio` is retired, the first and last rows need a new target.

## Studio addresses the site depends on

The live site, its redirects and its Studio feed link into studio.itspatmorgan.com. These must keep working through the cutover, and after it for as long as old links exist:

- Rua dos Azulejos: `/prototypes/fjyyzgfcb0h6dd6e/artifacts/k7m4p9r2v5w8x3z6`
- Pattern Engine: `/prototypes/vjwrvf5t8z1cbwy3/artifacts/tc3b4fm8y98jv6nx`, opened with article settings in its query string
- The Website system's Pixel wave text and Logo pages: `/systems/v4576ka1mbpbqdp1/components/pixel-wave-text` and `/components/logo`

So the Website system, its `pixel-wave-text` and `logo` components, and those two prototypes stay where they are.

## Files beside the pages

The favicons in `public/` (SVG, ICO, PNG sizes and the Apple touch icon) and every page's share image (`public/images/share/`) are recorded in this prototype's `assets/site/brand/` and `assets/site/share/`. The new site sets its own; the record keeps the old ones.

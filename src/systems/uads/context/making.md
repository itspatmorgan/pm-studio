# How the site is made

The new site lives in three places, and each owns one thing.

| Place | Owns | Change it when |
| --- | --- | --- |
| Paper, this system | The parts: type, sections, figures and their rules | A part should look or work differently everywhere |
| [The new site’s visuals](/prototypes/q7s1y5bs2efbmad8) | The working out: versions of each figure, and the current one | You want to try another drawing, crop or share card |
| [itspatmorgan.com in Prototypes](/prototypes/q7s1y5bs2efbmad8) | The pages: what goes where, the words and the films | The site’s content or order changes |

A figure goes round in that order:

1. Draw it in Visuals, as a version made from Paper’s components. Try others beside it, and settle on one.
2. Put what that settled into Paper, as a component or a setting of one.
3. Use the component on the page. Visuals then draws from the same component, so the two can’t drift apart.

A page can’t import a visual directly, which is why step 2 is there. A picture that stays a picture, such as the share card, needs no component: export it from Visuals.

The live site follows the prototype: its repository, itspatmorgan.com, brings the pages over with `pnpm studio:pull` and adds the addresses, the essays and the hosting. Change a page here, never there.

The prototype has two canvases to look at it all on: [Key Screens](/prototypes/q7s1y5bs2efbmad8/artifacts/018vfdkf13fhvf0q), every page whole, and [Design System](/prototypes/q7s1y5bs2efbmad8/artifacts/hw61qct9gywzbzx1), what Paper is now. The second is made of the views in `system-sheets/`, drawn with Paper’s own components. When Paper gains or loses a size, a control or a part, change its sheet too.

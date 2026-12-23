---
name: feature-art
description: Art for an article or a launch, made to stop a scroll and set its tone. Use it to make feature art in Visuals.
metadata:
  label: Feature art
  short: Art
  formats: board-wide, social-portrait
  ask: "Make feature art for the essay on taste, for the article and its social post."
  gives: "Art with no words, drawn once and laid out at each format: the wide tile for the article and the board, and a 4:5 post for X and LinkedIn."
  ships: "Exported into the site: WebP for the article and the board, JPEG for the social post."
---

# Feature art

How to make one. The [use-visuals skill](../use-visuals/SKILL.md) covers the rest: starting the visual, its versions, and export. A design system that has a skill with this one's name overrides it for its projects.

Feature art opens an article or announces a launch. It sets a tone and makes someone stop, and it often travels on its own, so it has to work small, in a feed, without the headline beside it. The picture a
page shows when its link is shared is a share card.

## Compose it

- One idea with a strong silhouette: a shape, a pattern or a scene that reads at a thumbnail's size.
- Use the brand's palette, type and texture from the project's design system. Generative or drawn art follows the
  brand's rules for it.
- Keep text out of the art unless the piece is about the words; the page and the share preview carry the headline.
- Draw it once and let it fill each format: `alsoAt` lists the other formats it ships at, and `<Frame
  format={useFormat(visual)}>` lays it out at each. Compose for the widest, then check the tallest (a social post) and
  move what crowds.
- Keep important shapes away from the edges and corners, where apps crop and round.

## Check it

- At every format on the visual's page, and as a thumbnail about 300px wide.
- In light and dark.
- Export as JPEG for social posts, which every app accepts; WebP for the website.

# itspatmorgan.com

Who Patrick's site is for, and how it shows work and speaks. [Design](design.md) says how it looks. Read both before changing a page in the itspatmorgan.com prototype.

## Who reads it

1. **Design and product leaders** at companies that build ambitious software. They usually arrive from a link someone shared, and they skim. In a couple of minutes they want real shipped product, the judgment behind it, and outcomes they can trust.
2. **Designers and builders** who know Patrick from Unknown Arts, Design Studio, talks or the community. They come for the ideas, the tools and the craft.
3. **Engineers** who look at how the work is built: the demos, Design Studio and the site's own public repository.

The bar: would the people who lead design at the best product teams look at this and want to work with Patrick? If a page, picture or interaction wouldn't survive that look, it isn't done.

## Showing the work

- Lead with real shipped interfaces, recreated faithfully. Draw an illustration only where no interface exists. Never ship a stand-in: gray bars, invented documents and fake queues undercut the claim.
- Keep content where it lives in the product, and don't stage behavior it doesn't have. When a liberty improves the screen, say so.
- Give every page, slide and card one point. Its headline and first picture should carry it alone. What doesn't serve it goes.
- Reuse what UADS has by default. Design something custom only where it carries the story, and then make it excellent.
- Put unusually good craft inside patterns people already know, so nobody has to learn a page.
- Publish finished work. Keep half-made experiments in the studio.

## On a phone, and in motion

- Phones get the whole picture at the same proportions. Zoom gently, and only where a step needs a closer look: no zoom beats a wrong one.
- Light and dark, a 390px phone and reduced motion all count equally. Terminals, code and diagrams follow the page's theme.
- Clicks, loads and transitions feel instant and quiet. Moving between pages takes under about 250ms, states cross-fade rather than blink, and nothing jumps on load. Treat jank as a bug.

## Words

- The site is a practitioner sharing work and ideas, not a candidate making a pitch. Contact links are welcome. "Hire me" and availability language are not.
- Outcomes are specific and true to what Patrick did, and team decisions say "we". Never invent a number, a quote or a date.
- Sentence case everywhere, with no all-caps labels. A caption appears only when it says something the picture and headline don't.
- Fix a word left alone on its last line by rewriting, never with narrower text.
- Words about the community name no city.

## Names

- **Design Studio**, always in full and capitalized, plural **Design Studios**. Never "studio" for the product. Link it to its page, `/design-studio`. Link to its case study only when the point is the story of making it.
- **Studio** is Patrick's own Design Studio and what's shown from it, not "Lab" or "Tools".
- **Work**, not "Projects" or "Experience". **Writing**, not "Blog".

## Talking about installing Design Studio

- Say "agent harness" for where someone works with their coding agent. The harness logos are examples, not choices to install.
- Link to Design Studio's own [installation guide](https://github.com/itspatmorgan/design-studio/blob/main/src/platform/context/installing.md) and [publishing guide](https://github.com/itspatmorgan/design-studio/blob/main/src/platform/context/publishing.md) rather than writing another. Leave plugins out.
- Installing and publishing are two separate steps, and publishing is optional. Vercel, Netlify and Cloudflare are examples: any static host works.
- The site also gives agents a plain-text guide, `/design-studio/agent.txt`, kept in its own repository. When the page changes what it says about installing or publishing, that guide changes with it.
- The release they name comes from `_data/release.ts`. Design Studio's releases set the site's copy, so don't write a version anywhere else.

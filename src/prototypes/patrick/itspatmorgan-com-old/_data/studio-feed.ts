// The Studio feed, from itspatmorgan.com's src/data/studio-feed.json and the stills in public/studio/. Taken from the site at c29a77f, the deployed version on 2026-12-21.
import still0 from '../assets/site/studio/ka1cw46g0wkvxj8k-light.webp';
import still1 from '../assets/site/studio/ka1cw46g0wkvxj8k-dark.webp';
import still2 from '../assets/site/studio/z29gs4rdpkeb3kc2-light.webp';
import still3 from '../assets/site/studio/z29gs4rdpkeb3kc2-dark.webp';
import still4 from '../assets/site/studio/kr6jxa701c70653w-light.webp';
import still5 from '../assets/site/studio/kr6jxa701c70653w-dark.webp';
import still6 from '../assets/site/studio/egxhnxp9k7qpmsts-light.webp';
import still7 from '../assets/site/studio/egxhnxp9k7qpmsts-dark.webp';

export type FeedItem = { id: string; title: string; line: string; summary: string | null; caption: string | null; type: string; href: string; width: number; height: number };

export const studioUrl = "https://studio.itspatmorgan.com";
export const feed: FeedItem[] = [
  {
    "id": "ka1cw46g0wkvxj8k",
    "title": "Rua dos Azulejos",
    "line": "Interactive street",
    "summary": "A street in Lisbon where every house wears a different Portuguese tile tradition. Walk along it, lift a tile off a wall, and design a house of your own. I made its pictures with Google's Nano Banana.",
    "caption": null,
    "type": "feature-art",
    "href": "https://studio.itspatmorgan.com/prototypes/fjyyzgfcb0h6dd6e/artifacts/k7m4p9r2v5w8x3z6",
    "width": 960,
    "height": 504
  },
  {
    "id": "z29gs4rdpkeb3kc2",
    "title": "Pattern Engine",
    "line": "Tool for Unknown Arts",
    "summary": "Draws the feature art for each Unknown Arts article from settings it keeps.",
    "caption": null,
    "type": "feature-art",
    "href": "https://studio.itspatmorgan.com/prototypes/vjwrvf5t8z1cbwy3/artifacts/tc3b4fm8y98jv6nx",
    "width": 960,
    "height": 504
  },
  {
    "id": "kr6jxa701c70653w",
    "title": "Pixel Wave",
    "line": "Type study",
    "summary": "A split-flap reveal: letters flip through Geist Pixel and settle into Geist Sans.",
    "caption": null,
    "type": "identity",
    "href": "https://studio.itspatmorgan.com/systems/v4576ka1mbpbqdp1/components/pixel-wave-text",
    "width": 600,
    "height": 630
  },
  {
    "id": "egxhnxp9k7qpmsts",
    "title": "Pixel Mark",
    "line": "Identity",
    "summary": "My mark: four pixels that spell P in braille and double as my sidebar toggle.",
    "caption": null,
    "type": "identity",
    "href": "https://studio.itspatmorgan.com/systems/v4576ka1mbpbqdp1/components/logo",
    "width": 800,
    "height": 450
  }
];

/** The stills Studio drew for each item the site doesn't draw live, in light and dark. */
export const stills: Record<string, { light: string; dark: string }> = {
  ka1cw46g0wkvxj8k: { light: still0, dark: still1 },
  z29gs4rdpkeb3kc2: { light: still2, dark: still3 },
  kr6jxa701c70653w: { light: still4, dark: still5 },
  egxhnxp9k7qpmsts: { light: still6, dark: still7 },
};

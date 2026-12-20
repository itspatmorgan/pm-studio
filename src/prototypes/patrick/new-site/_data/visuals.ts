import type { Version } from '@/systems/paper/components/versions';
import v1 from '../assets/visuals/ade-1.webp';
import v1Dark from '../assets/visuals/ade-1-dark.webp';
import v2 from '../assets/visuals/ade-2.webp';
import v2Dark from '../assets/visuals/ade-2-dark.webp';
import v3 from '../assets/visuals/ade-3.webp';
import v3Dark from '../assets/visuals/ade-3-dark.webp';
import v4 from '../assets/visuals/ade-4.webp';
import v4Dark from '../assets/visuals/ade-4-dark.webp';
import v5 from '../assets/visuals/ade-5.webp';
import v5Dark from '../assets/visuals/ade-5-dark.webp';
import v6 from '../assets/visuals/ade-6.webp';
import v6Dark from '../assets/visuals/ade-6-dark.webp';
import v7 from '../assets/visuals/ade-7.webp';
import v7Dark from '../assets/visuals/ade-7-dark.webp';

// The card for his work at Sublime, as it was made in Visuals: each version, and what was said about it there.
export const adeVersions: Version[] = [
  { light: v1, dark: v1Dark, alt: 'The rule ADÉ wrote, as its name and code in one panel', note: '“Shows the output, not the agent. Who wrote this?”' },
  { light: v2, dark: v2Dark, alt: 'ADÉ’s own card, alone', note: '“Now it’s a mascot. Show what it did.”' },
  { light: v3, dark: v3Dark, alt: 'ADÉ’s card, with the rule it’s writing in front, in progress', note: '“Reads as unfinished. Show the rule landing.”' },
  { light: v4, dark: v4Dark, alt: 'ADÉ’s card, with the rule accepted by a reviewer', note: '“A reviewer accepting it undersells the point: ADÉ finished on its own…”' },
  { light: v5, dark: v5Dark, alt: 'The rule accepted automatically, covering the top of ADÉ’s art', note: '“The rule covers the art. Move it over the card’s bottom edge…”' },
  { light: v6, dark: v6Dark, alt: 'The rule over the bottom edge, as wide as ADÉ’s card', note: '“Inset it from the sides so ADÉ’s card reads behind it, and let it play…”' },
  { light: v7, dark: v7Dark, alt: 'The rule accepted automatically, set in from the sides of ADÉ’s card', note: 'The one I picked, now on my site' },
];

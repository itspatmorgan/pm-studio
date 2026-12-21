import type { SystemIntro } from '#studio/system';
export default {
  summary: "itspatmorgan.com's tokens, type, icons, and motion, the record of the site as deployed on 2026-12-21, before its redesign.",
  overview: {
    starter: false,
    guidance: 'Design principles and styling rules from the site, plus a record of what was ported and how.',
    code: 'The site\'s shell, cards, generative art, case study scenes, and product demos, with Button, Badge, and the pixel-mark Logo, styled by its warm OKLCH palette, Geist, Hugeicons, and motion tokens.',
    curation: {
      stage: 'prototype',
      summary: 'Ported from itspatmorgan.com at c29a77f, the version deployed on 2026-12-21: foundations, shell, shared pieces, and demos. Every site page is a view in the itspatmorgan.com prototype, checked against screenshots of the live site.',
      nextStep: 'Complete as a record. The cutover map in the prototype says what the new edition does with each address.',
      sources: [{ label: 'itspatmorgan.com', url: 'https://itspatmorgan.com' }],
      record: 'curation.md',
    },
  },
} satisfies SystemIntro;

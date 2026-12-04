import type { SystemIntro } from '#studio/system';
export default {
  // The system's card on the Systems index: the mark and the voice, in the site's own type and palette.
  cover: (
    <div className='flex h-full flex-col justify-between p-6'>
      <svg viewBox='0 0 28 28' width='28' height='28' aria-hidden className='logo-root'>
        <rect className='logo-bg' width='28' height='28' rx='6.2' />
        <rect className='logo-pixel' x='8' y='4.5' width='5' height='5' rx='0.6' />
        <rect className='logo-pixel' x='15' y='4.5' width='5' height='5' rx='0.6' />
        <rect className='logo-pixel' x='8' y='11.5' width='5' height='5' rx='0.6' />
        <rect className='logo-pixel' x='8' y='18.5' width='5' height='5' rx='0.6' />
      </svg>
      <div className='grid gap-2'>
        <p className='font-sans text-3xl leading-tight font-semibold tracking-tight'>Designer<br />who builds.</p>
        <p className='font-mono text-[11px] text-muted-foreground'>Geist · Geist Mono · warm OKLCH</p>
      </div>
    </div>
  ),
  summary: "itspatmorgan.com's tokens, type, icons, and motion, for prototyping the site and its Lab experiments.",
  overview: {
    starter: false,
    guidance: 'Design principles and styling rules from the site, plus a record of what was ported and how.',
    code: 'The site\'s shell, cards, generative art, case study scenes, and product demos, with Button, Badge, and the pixel-mark Logo, styled by its warm OKLCH palette, Geist, Hugeicons, and motion tokens.',
    curation: {
      stage: 'prototype',
      summary: 'Ported from itspatmorgan.com: foundations, shell, shared pieces, and demos. Every site page is a view in the itspatmorgan.com prototype.',
      nextStep: 'Review the pages against the live site, then formalize the next visual-system pieces.',
      sources: [{ label: 'itspatmorgan.com', url: 'https://itspatmorgan.com' }],
      record: 'curation.md',
    },
  },
} satisfies SystemIntro;

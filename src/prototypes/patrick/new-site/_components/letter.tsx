import { PassageDrawing, passages, type Scene } from '@/systems/paper/components/ovid';
import { Caption } from '@/systems/paper/components/figure';
import { wide } from '@/systems/paper/components/section';
import { caption } from '@/systems/paper/components/type';

// The About page's drawings of Daedalus's story: the way out, which closes the letter, the labyrinth and the wings aloft, small
// section breaks where the story is stuck and where it gets out, and his yearbook's half page, which sits beside the line. Its scenes and their moments are in scenes.tsx.

/** A part of the story drawn across the page, with Ovid's line under it. */
export function Drawn({ of }: { of: Scene }) {
  const { says, line, tall } = passages[of];
  return (
    <figure className="mt-(--item)">
      <div className={`relative ${tall}`}>
        <PassageDrawing of={of} />
      </div>
      <div className={wide}>
        <Caption controls={<span className={`${caption} not-italic`}>Ovid, Metamorphoses {line}</span>}>{says}</Caption>
      </div>
    </figure>
  );
}

/** A small drawing between two parts of the letter, as a section break: centered, in the reading column, with no caption, and
 *  no more room around it than a wider break would take, so it never stops the reading. */
export function Break({ of }: { of: Scene }) {
  return (
    <div className="relative mx-auto my-6 h-[88px] w-[128px] md:my-8 md:h-[112px] md:w-[164px]">
      <PassageDrawing of={of} />
    </div>
  );
}

/** His yearbook's half page, drawn, since there's no scan of it: the line, Nas, and Earthrise from Apollo 8. */
export function Yearbook() {
  return (
    <svg viewBox="0 0 300 190" role="img" aria-label="A yearbook’s half page: the line from Ovid, a line from Nas, and the Earth rising over the Moon" className="mb-3 block w-full text-(--pen)">
      <defs>
        <clipPath id="yearbook-earth">
          <circle cx="226" cy="92" r="30" />
        </clipPath>
        <pattern id="yearbook-hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="4" stroke="currentColor" strokeWidth="0.8" />
        </pattern>
      </defs>
      <rect x="0.5" y="0.5" width="299" height="189" fill="var(--background)" stroke="var(--line)" />
      <text x="16" y="30" className="font-serif" fontSize="12.5" fontStyle="italic" fill="currentColor">
        Et ignotas animum dimittit in artes.
      </text>
      <text x="16" y="48" className="font-serif" fontSize="11" fill="currentColor" opacity="0.7">
        Ovid
      </text>
      <text x="16" y="82" className="font-serif" fontSize="12.5" fontStyle="italic" fill="currentColor">
        The world is yours.
      </text>
      <text x="16" y="100" className="font-serif" fontSize="11" fill="currentColor" opacity="0.7">
        Nas
      </text>
      {/* Earthrise: half the Earth lit, over the Moon's edge. */}
      <circle cx="226" cy="92" r="30" fill="var(--stock)" stroke="currentColor" />
      <g clipPath="url(#yearbook-earth)">
        <rect x="226" y="58" width="40" height="70" fill="url(#yearbook-hatch)" />
        <path d="M 204 80 q 10 -8 18 0 t 14 4 M 208 100 q 8 6 16 -2" fill="none" stroke="currentColor" strokeWidth="0.8" />
      </g>
      <path d="M 150 190 Q 226 138 300 156 L 300 190 Z" fill="var(--background)" stroke="currentColor" />
      <path d="M 180 170 q 6 -3 12 0 M 236 160 q 5 -2 10 0 M 262 172 q 4 -2 8 0" fill="none" stroke="currentColor" strokeWidth="0.8" />
      <text x="16" y="176" className="font-sans" fontSize="9" fill="currentColor" opacity="0.6">
        Apollo 8, 1968
      </text>
    </svg>
  );
}

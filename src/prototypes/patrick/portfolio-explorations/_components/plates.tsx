import { useId, type ReactElement } from 'react';

// Plates: small compositions in the Unknown Arts manner, drawn rather than pasted. The collages lend their palette
// (bone paper, ink, sand, umber, gold leaf and the mark's peach), their textures (paper grain, veined stone, foil)
// and their shapes (circles, slabs, columns, stairs, arches). Each plate carries its own paper, like a printed plate
// tipped into a book, so it reads the same in light and dark.

export const ink = '#2c2c25';
export const bone = '#ebe4d3';
export const sand = '#c4b79a';
export const stone = '#a0977d';
export const umber = '#685948';
export const gold = '#b8955a';
export const peach = '#f1cfb0';

export type PlateKind = 'cover' | 'arch' | 'steps' | 'orbit';

function Defs({ id }: { id: string }) {
  return (
    <defs>
      {/* Paper: fine grain over everything. */}
      <filter id={`${id}-grain`} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4" stitchTiles="stitch" />
        <feColorMatrix values="0 0 0 0 0.16  0 0 0 0 0.15  0 0 0 0 0.12  0 0 0 0.55 0" />
        <feComposite in2="SourceGraphic" operator="in" />
      </filter>
      {/* Stone: long soft veins. */}
      <filter id={`${id}-vein`} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="turbulence" baseFrequency="0.006 0.028" numOctaves="4" seed="11" />
        <feColorMatrix values="0 0 0 0 0.92  0 0 0 0 0.9  0 0 0 0 0.85  0 0 0 -2.4 1.05" />
        <feComposite in2="SourceGraphic" operator="in" />
      </filter>
      {/* Gold leaf: a mottled foil. */}
      <filter id={`${id}-foil`} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="7" />
        <feColorMatrix values="0 0 0 0 0.42  0 0 0 0 0.3  0 0 0 0 0.14  0 0 0 1.3 -0.45" />
        <feComposite in2="SourceGraphic" operator="in" />
      </filter>
    </defs>
  );
}

/** A shape with a texture laid into it: the shape once in its color, then again through the texture filter. */
function Textured({ id, filter, children, opacity = 1 }: { id: string; filter: 'vein' | 'foil'; children: ReactElement; opacity?: number }) {
  return (
    <g>
      {children}
      <g filter={`url(#${id}-${filter})`} opacity={opacity}>
        {children}
      </g>
    </g>
  );
}

export function Plate({ kind, className = '', label }: { kind: PlateKind; className?: string; label?: string }) {
  const id = `plate${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <svg viewBox="0 0 600 420" className={`block ${className}`} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} preserveAspectRatio="xMidYMid slice">
      <Defs id={id} />
      <rect width="600" height="420" fill={bone} />
      {kind === 'cover' && (
        <>
          <rect x="0" y="318" width="600" height="102" fill={sand} />
          <Textured id={id} filter="vein" opacity={0.5}>
            <circle cx="214" cy="222" r="146" fill={ink} />
          </Textured>
          <rect x="300" y="40" width="64" height="380" fill={ink} />
          <rect x="300" y="40" width="64" height="380" fill={umber} opacity="0.18" />
          <Textured id={id} filter="foil">
            <circle cx="474" cy="128" r="62" fill={gold} />
          </Textured>
          <path d="M364 318h52v-26h52v-26h52v-26h80v178H364z" fill={stone} />
        </>
      )}
      {kind === 'arch' && (
        <>
          <rect x="0" y="300" width="600" height="120" fill={sand} opacity="0.7" />
          <path d="M210 420V200a90 90 0 0 1 180 0v220z" fill={peach} />
          <Textured id={id} filter="vein" opacity={0.45}>
            <path d="M246 420V214a54 54 0 0 1 108 0v206z" fill={ink} />
          </Textured>
          <path d="M440 120 492 236H388z" fill="none" stroke={ink} strokeWidth="2.5" />
          <Textured id={id} filter="foil">
            <circle cx="132" cy="112" r="40" fill={gold} />
          </Textured>
        </>
      )}
      {kind === 'steps' && (
        <>
          <path d="M0 420V352h96v-48h96v-48h96v-48h96v-48h96v-48h120v308z" fill={ink} />
          <path d="M0 420V352h96v-48h96v-48h96v-48h96v-48h96v-48h120v308z" fill={umber} opacity="0.2" />
          <Textured id={id} filter="foil">
            <circle cx="166" cy="128" r="54" fill={gold} />
          </Textured>
          <rect x="432" y="40" width="22" height="72" fill={stone} />
        </>
      )}
      {kind === 'orbit' && (
        <>
          <Textured id={id} filter="vein" opacity={0.5}>
            <circle cx="300" cy="230" r="128" fill={ink} />
          </Textured>
          <circle cx="300" cy="230" r="176" fill="none" stroke={ink} strokeWidth="1.2" opacity="0.5" />
          <Textured id={id} filter="foil">
            <circle cx="452" cy="118" r="26" fill={gold} />
          </Textured>
          <rect x="96" y="300" width="96" height="120" fill={sand} />
        </>
      )}
      <rect width="600" height="420" fill={bone} filter={`url(#${id}-grain)`} opacity="0.35" />
    </svg>
  );
}

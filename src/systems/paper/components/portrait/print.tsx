import { useId } from 'react';

/** A photo printed in two inks, brown on sand, with all its tones. Each color is what the photo's dark, middle and light turn into. */
export function Print({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  const id = useId();
  return (
    <>
      <svg aria-hidden="true" className="absolute size-0">
        <filter id={id} colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values=".35 .55 .1 0 0  .35 .55 .1 0 0  .35 .55 .1 0 0  0 0 0 1 0" />
          <feComponentTransfer>
            <feFuncR type="table" tableValues=".09 .36 .66 .88 .93" />
            <feFuncG type="table" tableValues=".07 .27 .54 .81 .87" />
            <feFuncB type="table" tableValues=".05 .19 .39 .69 .77" />
          </feComponentTransfer>
        </filter>
      </svg>
      <img src={src} alt={alt} className={`block object-cover ${className}`} style={{ filter: `url(#${id})` }} />
    </>
  );
}

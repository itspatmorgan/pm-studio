import { CURSOR } from '@/systems/uads/components/mark';

/** Each letter's dots, by their numbers in braille: 1 to 3 down the left, 4 to 6 down the right. */
export const DOTS: Record<string, string> = { a: '1', b: '12', c: '14', d: '145', e: '15', f: '124', g: '1245', h: '125', i: '24', j: '245', k: '13', l: '123', m: '134', n: '1345', o: '135', p: '1234', q: '12345', r: '1235', s: '234', t: '2345', u: '136', v: '1236', w: '2456', x: '1346', y: '13456', z: '1356' };
export const holds = ['nothing', 'cursor', 'circle', 'quarter', 'caret', 'slash'] as const;
export type Holds = (typeof holds)[number];

const PIXEL = 5;
const PITCH = 7;
const spot = (dot: number): [number, number] => [dot > 3 ? 1 : 0, (dot - 1) % 3];

/** The dots a letter has. */
export const cellsOf = (letter: string) => [...DOTS[letter]].map(Number);
/** A letter from the top two rows is drawn in two, unless that leaves it no empty place. */
const rowsOf = (letter: string) => (/[36]/.test(DOTS[letter]) || DOTS[letter].length > 3 ? 3 : 2);
/** The places a letter leaves, the lowest on the left first. */
export const empties = (letter: string) => [3, 2, 1, 6, 5, 4].filter(d => !DOTS[letter].includes(String(d)) && spot(d)[1] < rowsOf(letter));

/** What goes in an empty place, drawn in the five units of a pixel. The cursor and the quarter face the letter: right from the left column, and up, unless they're at the top. */
function Held({ is, dot }: { is: Holds; dot: number }) {
  const [col, row] = spot(dot);
  const facing = `translate(${col ? PIXEL : 0} ${row ? 0 : PIXEL}) scale(${col ? -1 : 1} ${row ? 1 : -1})`;
  if (is === 'cursor') return <path transform={`${facing} translate(5.5 -0.5)`} d={CURSOR} />;
  if (is === 'circle') return <circle cx="2.5" cy="2.5" r="2.5" />;
  if (is === 'quarter') return <path transform={facing} d="M0 0A5 5 0 0 1 5 5H0Z" />;
  if (is === 'caret') return <path d="M1.75 0h1.5v5h-1.5Z" />;
  if (is === 'slash') return <path d="M0 5L3 0H5L2 5Z" />;
  return null;
}

/** A letter in pixels, with one thing in one of the places it leaves empty. */
export function PixelLetter({ letter, held, at, label, onPlace, full, className = '' }: { letter: string; held: Holds; /** The dot whose place it's in. */ at: number | null; label?: string; /** Leaves room for all three rows, so letters beside each other are one size. */ full?: boolean; /** Makes the empty places ones to choose between. */ onPlace?: (dot: number) => void; className?: string }) {
  const rows = full ? 3 : rowsOf(letter);
  const place = (dot: number) => { const [c, r] = spot(dot); return `translate(${c * PITCH} ${r * PITCH})`; };
  return (
    <svg viewBox={`-2 -2 16 ${rows * PITCH + 2}`} role={onPlace ? 'group' : label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} fill="currentColor" className={`overflow-visible ${className}`}>
      {cellsOf(letter).map(dot => <path key={dot} transform={place(dot)} d="M0 0h5v5H0Z" />)}
      {at !== null && <g transform={place(at)}><Held is={held} dot={at} /></g>}
      {onPlace && empties(letter).filter(d => d !== at).map(dot => (
        <rect key={dot} transform={place(dot)} width="5" height="5" role="button" tabIndex={0} aria-label={`Put it in place ${dot}`} onClick={() => onPlace(dot)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPlace(dot); } }} className="cursor-pointer fill-transparent stroke-(--line) transition-colors hover:fill-(--stock)" strokeWidth="1" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}

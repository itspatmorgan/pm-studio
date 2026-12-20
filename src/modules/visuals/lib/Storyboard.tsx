import { useEffect, useState } from 'react';
import { FORMATS, type FormatId } from './formats';
import { filmAt, NotHere } from './NotHere';
import type { VisualMeta } from './visual';

/** What a storyboard's file holds: a picture of each shot, beside it, and what's said and done there. Times are in seconds. */
type Board = { length: number; shots: { picture: string; at: number; length: number; words: string; about: string }[] };

const seconds = (n: number) => `${Math.round(n * 10) / 10}s`;

/** The grid that draws the shots largest, each with three lines under it. */
function columnsFor(count: number, room: { width: number; height: number }, shape: number, gap: number, text: number) {
  let best = { columns: 1, width: 0 };
  for (let columns = 1; columns <= count; columns++) {
    const rows = Math.ceil(count / columns);
    const width = Math.min((room.width - gap * (columns - 1)) / columns, ((room.height - gap * (rows - 1)) / rows - text) * shape);
    if (width > best.width) best = { columns, width };
  }
  return best;
}

// A film before it's filmed: every shot in order on one sheet, at its format. Press a shot to see it as large as the film,
// and the arrow keys go from one to the next.
export function Storyboard({ format, film }: { format: FormatId; film: VisualMeta['film'] }) {
  const src = filmAt(film, format);
  const { width, height } = FORMATS[format];
  const [board, setBoard] = useState<Board | null>();
  const [open, setOpen] = useState<number>();
  useEffect(() => {
    let on = true;
    fetch(src)
      .then(r => (r.ok ? (r.json() as Promise<Board>) : Promise.reject(new Error(`${r.status}`))))
      .then(b => on && setBoard(b), () => on && setBoard(null));
    return () => void (on = false);
  }, [src]);
  const count = board?.shots.length ?? 0;
  useEffect(() => {
    if (open === undefined) return;
    const key = (e: KeyboardEvent) => {
      const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (by) setOpen(Math.min(count - 1, Math.max(0, open + by)));
      else if (e.key === 'Escape') setOpen(undefined);
      else return;
      e.preventDefault();
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [open, count]);

  if (board === undefined) return null;
  if (board === null) return <NotHere>This storyboard hasn’t been saved to the cloud yet.</NotHere>;
  // Beside its file while it's being made, and inside it once it's saved.
  const picture = (n: number) => new URL(board.shots[n].picture, new URL(src, location.href)).href;

  if (open !== undefined)
    return (
      <button type='button' autoFocus aria-label={`Shot ${open + 1} of ${count}. Back to the storyboard`} onClick={() => setOpen(undefined)} style={{ display: 'block', width: '100%', height: '100%', cursor: 'zoom-out' }}>
        <img src={picture(open)} alt={board.shots[open].about} style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }} />
      </button>
    );

  const [pad, gap, type] = [56, 40, 25];
  const text = 18 + type * 1.35 * 3;
  const { columns, width: each } = columnsFor(count, { width: width - pad * 2, height: height - pad * 2 }, width / height, gap, text);
  return (
    <ol style={{ height: '100%', margin: 0, padding: pad, display: 'grid', gridTemplateColumns: `repeat(${columns}, ${each}px)`, gap, justifyContent: 'center', alignContent: 'center', listStyle: 'none', fontSize: type, lineHeight: 1.35 }}>
      {board.shots.map((shot, n) => (
        <li key={n}>
          <button type='button' onClick={() => setOpen(n)} aria-label={`Shot ${n + 1}, larger`} style={{ display: 'block', width: '100%', cursor: 'zoom-in', outlineOffset: 4 }}>
            <img src={picture(n)} alt='' style={{ display: 'block', width: '100%', aspectRatio: `${width} / ${height}`, objectFit: 'cover', boxShadow: '0 0 0 1px color-mix(in srgb, currentColor 18%, transparent)' }} />
          </button>
          <p style={{ margin: '18px 0 0', minHeight: type * 1.35 * 3, textWrap: 'pretty' }}>
            <span style={{ opacity: 0.6, fontVariantNumeric: 'tabular-nums' }}>
              {n + 1} · {seconds(shot.length)}
            </span>
            <br />
            {shot.about || shot.words}
          </p>
        </li>
      ))}
    </ol>
  );
}

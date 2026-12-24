import { RECORDS, type Disc, type RecordId } from '../_data/records';
import walking from '../hosted-media/board/above.jpg';
import css from './shelf.module.css';

/** The front of each sleeve. */
function Cover({ id }: { id: RecordId }) {
  if (id === 'noir')
    return (
      <svg viewBox="0 0 300 300" aria-hidden="true">
        <defs>
          <radialGradient id="noir-lamp" cx="0.62" cy="0.4" r="0.62">
            <stop offset="0" stopColor="#ffcf8a" />
            <stop offset="0.5" stopColor="#c7843f" />
            <stop offset="1" stopColor="#2a1a12" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="300" height="300" fill="#0d0e12" />
        <g transform="rotate(-9 150 150)">
          {Array.from({ length: 15 }, (_, i) => (
            <rect key={i} x="52" y={34 + i * 15} width="260" height="7.5" fill="url(#noir-lamp)" style={{ transformBox: 'view-box' }} opacity={0.35 + 0.65 * Math.sin(((i + 1) / 16) * Math.PI)} />
          ))}
        </g>
        <text x="20" y="276" fill="#f2e3cb" fontSize="40" fontFamily="Newsreader, Georgia, serif" fontStyle="italic">
          Noir
        </text>
        <text x="280" y="274" textAnchor="end" fill="#f2e3cb" opacity="0.6" fontSize="9.5" fontFamily="Geist Variable, sans-serif">
          Patrick Morgan
        </text>
      </svg>
    );
  if (id === 'childs-play')
    return (
      <svg viewBox="0 0 300 300" aria-hidden="true">
        <rect width="300" height="300" fill="#f1e7d3" />
        <g stroke="#23211d" strokeWidth="1.4" fill="none">
          <path d="M150 0V46M62 60Q150 34 236 62M62 60V96M236 62V88M186 98Q236 78 276 100M186 98V122M276 100V126" />
        </g>
        <circle cx="62" cy="134" r="38" fill="#eeb127" />
        <circle cx="186" cy="146" r="24" fill="#d5402b" />
        <path d="M276 126l19 34h-38z" fill="#23211d" />
        <path d="M150 46c22 22 22 46 0 68c-22-22-22-46 0-68z" fill="#2f63a8" />
        <text x="20" y="276" fill="#23211d" fontSize="38" fontFamily="Newsreader, Georgia, serif">
          Child’s Play
        </text>
        <text x="20" y="232" fill="#23211d" opacity="0.65" fontSize="9.5" fontFamily="Geist Variable, sans-serif">
          Patrick Morgan
        </text>
      </svg>
    );
  return (
    <svg viewBox="0 0 300 300" aria-hidden="true">
      <rect width="300" height="300" fill="#e4dccb" />
      <image href={walking} x="0" y="0" width="300" height="225" preserveAspectRatio="xMidYMid slice" />
      <rect width="300" height="225" fill="#b98b4e" opacity="0.16" />
      <text x="16" y="261" fill="#1f1b16" fontSize="28.5" fontFamily="Newsreader, Georgia, serif">
        Ocean of Memories
      </text>
      <text x="17" y="281" fill="#1f1b16" opacity="0.65" fontSize="9.5" fontFamily="Geist Variable, sans-serif">
        Patrick Morgan
      </text>
    </svg>
  );
}

/** The records, taken off the shelf and held up to choose from. Choosing one puts it on. */
export function Shelf({ playing, onPick, onClose }: { playing: RecordId | null; onPick(record: Disc): void; onClose(): void }) {
  return (
    <div className={css.shelf} role="dialog" aria-modal="true" aria-label="Choose a record" onClick={onClose}>
      <ul className={css.sleeves}>
        {RECORDS.map((record, i) => (
          <li key={record.id} style={{ animationDelay: `${i * 70}ms` }}>
            <button type="button" className={css.sleeve} autoFocus={i === 0} onClick={event => (event.stopPropagation(), onPick(record))}>
              <span className={css.disc} style={{ ['--label' as string]: `rgb(${record.label.map(v => Math.round(v * 225)).join(' ')})` }} aria-hidden="true" />
              <span className={css.cover}>
                <Cover id={record.id} />
              </span>
              <span className={css.name}>{record.title}</span>
              <span className={css.length}>{playing === record.id ? 'Playing now' : record.length}</span>
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className={css.back} onClick={onClose}>
        Back to the room
      </button>
    </div>
  );
}

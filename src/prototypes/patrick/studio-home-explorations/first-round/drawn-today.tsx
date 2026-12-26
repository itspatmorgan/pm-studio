/** @studio-id abf5hbtbhsd8a1jm */
import { useEffect, useRef, useState } from 'react';
import { divide, seedOf, type Rect } from '../_components/divide';
import { Home, NAME, places, Search, useSearch } from '../_components/parts';
import styles from '../_components/home.module.css';

// One drawing that everything on the opening is a cell of. The rest of it divides differently each day, so Home is never quite
// the same page twice. It's the drawing on itspatmorgan.com, in Studio's black and white.
export default function DrawnToday() {
  const [words, setWords] = useSearch();
  const sheet = useRef<HTMLElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [again, setAgain] = useState(0);
  const day = new Date();
  useEffect(() => {
    const watch = new ResizeObserver(([e]) => e && setSize({ w: Math.round(e.contentRect.width), h: Math.round(e.contentRect.height) }));
    watch.observe(sheet.current!);
    return () => watch.disconnect();
  }, []);
  const { w, h } = size;
  const phone = w < 860;
  const held: Rect = phone ? { x: 16, y: h - 300, w: w - 32, h: 284 } : { x: Math.round(w * 0.055), y: Math.round(h * 0.3), w: Math.round(w * 0.5), h: Math.round(h * 0.58) };
  const cells = w ? divide({ w, h }, held, seedOf(day) + again, phone ? 26 : 74) : [];
  return (
    <Home>
      <section ref={sheet} className={styles.today}>
        <svg className={styles.drawing} aria-hidden='true' key={again}>
          <defs>
            {[45, 0, 90].map(turn => (
              <pattern key={turn} id={`hatch-${turn}`} width='6' height='6' patternUnits='userSpaceOnUse' patternTransform={`rotate(${turn})`}>
                <path d='M0 0H6' stroke='currentColor' strokeWidth='1' />
              </pattern>
            ))}
          </defs>
          {cells.map((c, i) => (
            <rect key={i} x={c.x + 0.5} y={c.y + 0.5} width={c.w} height={c.h} fill={c.fill} style={{ '--i': i } as React.CSSProperties} />
          ))}
        </svg>
        <div className={styles.cells} style={{ left: held.x, top: held.y, width: held.w, height: held.h, gridTemplateRows: '1fr auto auto' }}>
          <header>
            <h1 className={styles.name}>{NAME}</h1>
          </header>
          <Search value={words} onChange={setWords} />
          <nav className={styles.trio} aria-label='Sections'>
            {places.map(p => (
              <a key={p.name} href={p.to} target='_top'>
                {p.name}
              </a>
            ))}
          </nav>
        </div>
        <p className={styles.drawn}>
          Drawn for {day.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
          <button type='button' onClick={() => setAgain(n => n + 1)}>
            Draw another
          </button>
        </p>
      </section>
    </Home>
  );
}

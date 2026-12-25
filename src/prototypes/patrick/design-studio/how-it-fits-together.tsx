/** @studio-id hex3vba9766hxmtr */
import { useState } from 'react';
import { Link } from '@module/prototypes';
import { parts, type Part, type PartId } from './_components/parts';
import styles from './_components/how-it-fits-together.module.css';

// The map's first picture: the parts Design Studio is made of and what each does for the others. Picking one shows
// what it is, where its files are and what it connects to, with a way into the area of the map that shows it live.
export default function HowItFits() {
  const [open, setOpen] = useState<PartId>('prototypes');
  const part = parts[open];
  const near = new Set<PartId>([open, ...part.connects.map(c => c.to)]);
  const tile = (id: PartId) => <Tile key={id} id={id} part={parts[id]} open={open === id} near={near.has(id)} onOpen={setOpen} />;
  return (
    <main className={styles.page}>
      <header className={styles.head}>
        <h1>How Design Studio fits together</h1>
        <p>Pick a part to see what it is, where it lives and what it connects to.</p>
      </header>
      <div className={styles.body}>
        <div className={styles.drawing}>
          <div className={styles.pair}>
            {tile('you')}
            {tile('agent')}
          </div>
          <p className={styles.down}>work on the same files</p>
          <div className={styles.flow}>
            {tile('systems')}
            <p className={styles.across}>supply</p>
            {tile('prototypes')}
            <p className={styles.across}>go out through</p>
            {tile('home')}
          </div>
          <p className={styles.up}>guided and extended by</p>
          <div className={styles.pair}>
            {tile('documentation')}
            {tile('modules')}
          </div>
          <div className={styles.base}>{tile('folder')}</div>
        </div>
        <section className={styles.panel} aria-live='polite'>
          <h2>{part.name}</h2>
          <p>{part.what}</p>
          <h3>Where it lives</h3>
          <p className={styles.path}>{part.where}</p>
          <h3>Connects to</h3>
          <ul>
            {part.connects.map(c => (
              <li key={c.to}>
                <button type='button' onClick={() => setOpen(c.to)}>
                  {parts[c.to].name}
                </button>
                <span>{c.how}</span>
              </li>
            ))}
          </ul>
          {part.map && (
            <Link to={part.map.to} className={styles.live}>
              {part.map.label}
            </Link>
          )}
        </section>
      </div>
    </main>
  );
}

function Tile({ id, part, open, near, onOpen }: { id: PartId; part: Part; open: boolean; near: boolean; onOpen: (id: PartId) => void }) {
  return (
    <button
      type='button'
      aria-pressed={open}
      data-near={near || undefined}
      className={styles.tile}
      onClick={() => onOpen(id)}
    >
      <strong>{part.name}</strong>
      <span className={styles.line}>{part.line}</span>
      {part.holds && (
        <span className={styles.holds}>
          {part.holds.map(h => (
            <span key={h}>{h}</span>
          ))}
        </span>
      )}
    </button>
  );
}

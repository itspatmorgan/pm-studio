import { useEffect, useRef, useState } from 'react';
import { name } from '../type';
import PatternGround from '@itspatmorgan/personal/studio-page/PatternGround';
import styles from './ground.module.css';

// Why there's a Design Studio, as one band. Lines that go where they like run in from the left, for what's flexible, and a strict grid from
// the right, for what's true to the product. They cross in the middle, and that's where it stands. What's under each says what
// it gives, and what it costs.
const places = [
  { title: 'One-off prototypes', gives: 'Flexible to explore', but: 'but connected to nothing' },
  { title: 'Design Studio', gives: 'Flexible to explore', but: 'and true to your product' },
  { title: 'The production repo', gives: 'True to your product', but: 'but slow to explore in' },
];

export function Ground() {
  const root = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const seen = new IntersectionObserver(([entry]) => entry.isIntersecting && setDrawn(true), { threshold: 0.6 });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return (
    <div ref={root} data-drawn={drawn || undefined} className={styles.ground}>
      <div aria-hidden="true" className={styles.band}>
        <div className={styles.free}><PatternGround pattern="contours" seed={207} settings={{ weight: 0.6, ink: 0.55 }} /></div>
        <i className={styles.grid} />
      </div>
      <ul className={styles.places}>
        {places.map((p, i) => (
          <li key={p.title} className={i === 1 ? styles.main : ''}>
            <p className={`${name} ${styles.tile}`}>{p.title}</p>
            <p className={styles.says}><span>{p.gives}</span> <span>{p.but}</span></p>
          </li>
        ))}
      </ul>
    </div>
  );
}

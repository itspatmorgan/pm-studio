import type { CSSProperties } from 'react';
import { EVERY, type Disc } from '../_records/record';
import css from './colophon.module.css';

/** One instrument through the whole song: as thick as there is of it at each moment, measured from its own recording. */
function shape(values: number[], seconds: number) {
  const smooth = values.map((v, i) => (values[Math.max(0, i - 1)]! + 2 * v + values[Math.min(values.length - 1, i + 1)]!) / 4);
  const points = smooth.map((v, i) => [Math.min(100, ((i * EVERY) / seconds) * 100), v] as const);
  const side = (sign: number) =>
    points.map(([x, v], i) => {
      const y = 10 + sign * (0.35 + 8.4 * v);
      if (!i) return `${x.toFixed(2)} ${y.toFixed(2)}`;
      // Eased from one to the next, flat at each, so it swells and settles instead of zigzagging.
      const [px, pv] = points[i - 1]!;
      const half = ((px + x) / 2).toFixed(2);
      return `C${half} ${(10 + sign * (0.35 + 8.4 * pv)).toFixed(2)} ${half} ${y.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)}`;
    });
  const back = points.map(([x, v]) => [x, 10 + 0.35 + 8.4 * v] as const).reverse();
  const under = back.slice(1).map(([x, y], i) => {
    const [px, py] = back[i]!;
    const half = ((px + x) / 2).toFixed(2);
    return `C${half} ${py.toFixed(2)} ${half} ${y.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)}`;
  });
  return `M${side(-1).join('')}L${back[0]![0].toFixed(2)} ${back[0]![1].toFixed(2)}${under.join('')}Z`;
}

/** The back of a sleeve: how the record was made, and what each instrument in it does to the room. */
export function Colophon({ disc }: { disc: Disc }) {
  const { paper, ink, sky, inks, painted, title, dips, lettering, open, across } = disc.back;
  return (
    <div
      className={painted ? `${css.back} ${css.painted}` : css.back}
      data-lettering={lettering}
      data-open={open}
      data-across={across}
      style={{ '--paper': paper, '--ink': ink, '--sky': sky, '--picture': painted && `url(${painted})`, '--dips': dips, '--across': across } as CSSProperties}
    >
      <header>
        <h2>{title ? <img src={title} alt={disc.title} draggable={false} /> : disc.title}</h2>
        <p>{disc.length}</p>
      </header>
      <table className={css.score} aria-label="What each instrument does to the room">
        <tbody>
          {disc.desk.channels.map(({ id, name, what, moves }, i) => (
            <tr key={id} style={{ '--part': inks[i % inks.length] } as CSSProperties}>
              <th scope="row">{name}</th>
              <td className={css.line}>
                <svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
                  <path d={shape(moves, disc.seconds)} />
                </svg>
              </td>
              <td className={css.what}>{what}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <dl className={css.notes}>
        {disc.notes.map(([what, note]) => (
          <div key={what}>
            <dt>{what}</dt>
            <dd>{note}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

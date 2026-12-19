import { useRef } from 'react';
import { random } from '../divide';
import { clamp, ease, useCanvas } from './draw';
import { Line } from './pen';
import type { Reading } from './words';
import styles from './living.module.css';

// What a rule does to two weeks of email. Each square is one email, in the column of the day it came: solid is an attack, open
// is good email. The line is the rule. What it stops stays above, what it lets through falls below, so a good rule is one
// with everything solid on top and everything open underneath. The email is sample data, made so the rule as ADÉ wrote it
// does what the product's own sample job shows: 40 attacks stopped, and 2 good emails with them.

type Mail = { attack: boolean; day: number; qr: boolean; payroll: boolean; age: number; order: number };
const DAYS = 14;
const mail: Mail[] = (() => {
  const r = random(11);
  const make = (n: number, of: (i: number) => Omit<Mail, 'day' | 'order'>) => Array.from({ length: n }, (_, i) => ({ ...of(i), day: 0, order: r() }));
  const all = [
    ...make(40, i => ({ attack: true, qr: true, payroll: true, age: 2 + Math.round((i / 39) * 41) })),
    ...make(2, i => ({ attack: false, qr: true, payroll: true, age: 31 + i * 9 })),
    ...make(10, i => ({ attack: false, qr: true, payroll: true, age: 54 + i * 12 })),
    ...make(22, i => ({ attack: false, qr: true, payroll: false, age: i < 14 ? 3 + i * 3 : 200 + i * 9 })),
    ...make(18, i => ({ attack: false, qr: false, payroll: true, age: i < 12 ? 4 + i * 3 : 220 + i * 9 })),
    ...make(108, i => ({ attack: false, qr: false, payroll: false, age: i < 20 ? 2 + i * 2 : 200 + i * 7 })),
  ];
  // Dealt across the days, so none is much busier than another.
  return all.sort((a, b) => a.order - b.order).map((m, i) => ({ ...m, day: (i * 5 + Math.floor(r() * 3)) % DAYS, order: r() }));
})();

export const ATTACKS = mail.filter(m => m.attack).length;

export function judge({ qr, payroll, days }: Pick<Reading, 'qr' | 'payroll' | 'days'>) {
  const stops = (m: Mail) => (!qr || m.qr) && (!payroll || m.payroll) && m.age < days;
  const stopped = mail.map(stops);
  const caught = mail.filter((m, i) => m.attack && stopped[i]).length;
  const wrong = mail.filter((m, i) => !m.attack && stopped[i]).length;
  return { stopped, caught, wrong, right: Math.round(((caught + mail.length - ATTACKS - wrong) / mail.length) * 100) };
}

/** Whether the rule is on: by itself if it scored well enough for this team, or because a person said so. */
export const isLive = (r: Reading) => (judge(r).right >= r.bar && r.ruled !== 'rejected') || r.ruled === 'accepted';

/** How far down the line is; the same as the class on its `Line`. */
const AXIS = 0.47;

function Squares({ reading }: { reading: Reading }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const spots = useRef(mail.map(() => ({ x: 0, y: 0, fx: 0, fy: 0, tx: -1, ty: -1, at: 0 })));
  const { stopped } = judge(reading);
  const opened = useRef(0);
  useCanvas(canvas, ({ ctx, w, h, ink, now, still }) => {
    opened.current ||= now;
    const column = w / DAYS;
    const pitch = Math.min(16, Math.floor(column / 2.3), Math.floor((h * (1 - AXIS) - 12) / 8));
    const size = pitch - Math.max(3, Math.round(pitch * 0.28));
    const axis = h * AXIS;
    const heap = Array.from({ length: DAYS * 2 }, () => 0);
    const first = spots.current[0].tx < 0;
    let moving = false;
    // Attacks lie next to the line on either side, where a mistake is easiest to see.
    const order = mail.map((_, i) => i).sort((a, b) => Number(mail[b].attack) - Number(mail[a].attack) || mail[a].order - mail[b].order);
    ctx.lineWidth = 1;
    ctx.strokeStyle = ctx.fillStyle = ink;
    for (const i of order) {
      const m = mail[i];
      const up = stopped[i];
      const n = heap[m.day * 2 + Number(up)]++;
      const x = Math.round(m.day * column + column / 2 - pitch + (n % 2) * pitch + (pitch - size) / 2);
      const y = Math.round(up ? axis - 10 - size - Math.floor(n / 2) * pitch : axis + 11 + Math.floor(n / 2) * pitch);
      const s = spots.current[i];
      if (first) Object.assign(s, { x, y: still ? y : axis + 11 + ((i * 7) % 8) * pitch, fx: x, fy: axis + 11 + ((i * 7) % 8) * pitch, tx: x, ty: y, at: now + 500 + m.day * 60 + m.order * 200 });
      else if (s.tx !== x || s.ty !== y) Object.assign(s, { fx: s.x, fy: s.y, tx: x, ty: y, at: now + m.order * 160 });
      const t = still ? 1 : clamp((now - s.at) / 620);
      if (t < 1) moving = true;
      const k = ease(t);
      s.x = s.fx + (s.tx - s.fx) * k;
      s.y = s.fy + (s.ty - s.fy) * k;
      // A mistake is in full ink: an attack that got through, or good email that didn't. What's right is quieter.
      const wrong = m.attack !== up;
      if (m.attack) {
        ctx.globalAlpha = 1;
        ctx.fillRect(s.x, s.y, size, size);
      } else {
        ctx.globalAlpha = wrong ? 1 : 0.42;
        ctx.strokeRect(s.x + 0.5, s.y + 0.5, size - 1, size - 1);
      }
      if (wrong && t === 1) {
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(s.x + size / 2, s.y + size / 2, size * 0.98, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    return moving;
  });
  return <canvas ref={canvas} data-figure="sieve" className="absolute inset-0 size-full" aria-hidden="true" />;
}

export function Sieve({ reading }: { reading: Reading }) {
  const { caught, wrong } = judge(reading);
  const live = isLive(reading);
  return (
    <figure role="img" aria-label={`Two weeks of sample email. The rule stops ${caught} of ${ATTACKS} attacks and ${wrong} good emails. It is ${live ? 'live' : 'not live'}.`}>
      <div className="flex items-baseline justify-between text-[14px]">
        <span>Stopped by the rule</span>
        <span className="flex items-center gap-4 text-[13px] text-muted-foreground">
          <span className="flex items-center gap-1.5"><i className={`${styles.key} ${styles.solid}`} />Attack</span>
          <span className="flex items-center gap-1.5"><i className={styles.key} />Good email</span>
        </span>
      </div>
      <div className="relative mt-3 h-[206px] lg:h-[330px]">
        <Squares reading={reading} />
        <Line pull={150} className="inset-x-0 top-[47%]" />
      </div>
      <div className="mt-2 flex items-baseline justify-between text-[14px]">
        <span>Delivered</span>
        <span className="text-[13px] text-muted-foreground">Two weeks of sample email, a column a day</span>
      </div>
      {/* The switch between the rule and the mail it will act on. */}
      <div className="relative mt-3 h-[84px] lg:mt-12 lg:h-[92px]">
        <Line back pull={150} className="top-1/2 left-0 w-full lg:left-[6%] lg:w-[94%]" />
        <div className="absolute top-1/2 left-[42%] h-14 w-[104px] -translate-y-full bg-background" aria-hidden="true" />
        <svg viewBox="0 0 104 92" className={`${styles.switch} absolute top-1/2 left-[42%] h-[92px] -translate-y-1/2 w-[104px]`} data-closed={live || undefined} aria-hidden="true">
          <rect x="4" y="44" width="96" height="4" className={styles.gap} />
          <line x1="100" y1="46" x2="5" y2="46" className={styles.lever} />
          <circle cx="100" cy="46" r="4" />
          <circle cx="4" cy="46" r="4" />
        </svg>
        <span className="absolute top-[calc(50%+14px)] right-0 text-[14px]">The rule</span>
        <span className="absolute top-[calc(50%+14px)] left-[42%] w-[104px] text-center text-[14px] whitespace-nowrap">{live ? 'On' : reading.ruled === 'rejected' ? 'Rejected' : 'Waits for you'}</span>
        <span className={`absolute top-[calc(50%+14px)] left-0 text-[14px] transition-opacity duration-300 lg:left-[6%] ${live ? '' : 'opacity-35'}`}>Every inbox</span>
      </div>
    </figure>
  );
}

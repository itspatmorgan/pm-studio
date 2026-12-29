import { useEffect, useRef, useState } from 'react';
import cutout from '../../assets/images/portrait-cutout.webp';
import { useInk } from '../ink';
import { useDark, usePhone, useReduced, held } from '../theme-hooks';
import { random } from '../dividing-field';
import { sunlight } from './sunlight';
import { barbsOf, drawn, lay, loose, type Feather } from '../wings';

// The page opens quietly: all of it is there, and one feather comes down on the air. It's a drawing, like everything on the page, until
// it crosses the edge of his portrait. Inside, it's in the photo with him: it has a shadow, which falls on the wall behind him. It
// lands on his shoulder and lies there a moment, then comes apart as the wings in the story do, barb by barb from the tip to the
// quill, and what's left is the portrait. A little sun comes into the photo with it, and goes as it goes.

const embedded = held();
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
/** Seconds before it's let go, in the air, lying there, and coming apart. */
const [WAIT, FALL, LIE, APART] = [0.5, 6.2, 1.3, 3];
const END = WAIT + FALL + LIE + APART;
/** How many times it rocks from side to side. */
const ROCKS = 2.1;
/** How wide it is for its length. */
const WIDTH = 0.19;
/** The portrait's own size. What follows is measured in it. */
const PHOTO = 420;
/** Where its middle comes to rest, on his shoulder, and how it leans there. */
const REST = { x: 316, y: 279, turn: 0.42 };
const LONG = 112;
/** Paper to either side, for it to rock over. */
const ASIDE = 120;

let first: boolean | undefined;
/** Once in each tab, however often the page is loaded there: it's a surprise only the first time. */
function isFirst() {
  if (first !== undefined) return first;
  first = true;
  try {
    first = sessionStorage.getItem('feather') === null;
    sessionStorage.setItem('feather', 'fallen');
  } catch {
    // Nowhere to remember it, so it falls.
  }
  return first;
}

/** The same feather as it would be photographed: lit from above, with every barb of it, and parted in a few places. */
function photographed(feather: Feather, long: number) {
  const scale = 4;
  const [lead, trail] = [-0.36 * WIDTH * long, 0.64 * WIDTH * long];
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(long * scale);
  canvas.height = Math.ceil((trail - lead + 4) * scale);
  const top = lead - 2;
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(scale, 0, 0, scale, 0, -top * scale);
  ctx.save();
  ctx.clip(feather.line);
  const light = ctx.createLinearGradient(0, lead, 0, trail);
  light.addColorStop(0, '#f2e6cf');
  light.addColorStop(0.34, '#e2d2b4');
  light.addColorStop(0.4, '#d2bf9c');
  light.addColorStop(1, '#b9a27c');
  ctx.fillStyle = light;
  ctx.fill(feather.line);
  const rand = random(7);
  const lean = 0.75;
  ctx.lineWidth = long / 200;
  for (const side of [lead, trail])
    for (let x = 0; x < long; x += long / 170) {
      const shade = rand();
      const tone = (side === lead ? 0.86 : 0.68) + shade * 0.16 - (shade > 0.86 ? 0.3 : 0);
      ctx.strokeStyle = `rgb(${244 * tone} ${220 * tone} ${180 * tone} / 0.7)`;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.quadraticCurveTo(x + Math.abs(side) * lean * 0.6, side * 0.45, x + Math.abs(side) * lean, side);
      ctx.stroke();
    }
  ctx.restore();
  // Where the barbs have parted, the photo shows through.
  ctx.globalCompositeOperation = 'destination-out';
  for (const [at, side, gap] of [[0.42, trail, 0.013], [0.63, trail, 0.018], [0.74, lead, 0.012]]) {
    const end = at * long + Math.abs(side) * lean;
    ctx.beginPath();
    ctx.moveTo(at * long + Math.abs(side) * lean * 0.35, side * 0.35);
    ctx.lineTo(end - gap * long, side * 1.1);
    ctx.lineTo(end + gap * long, side * 1.1);
    ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  ctx.lineCap = 'round';
  for (const [color, width] of [['#7d6a4d', 0.01], ['#eadbc0', 0.004]] as const) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width * long;
    ctx.beginPath();
    ctx.moveTo(0.5, 0);
    ctx.lineTo(long * 0.97, 0);
    ctx.stroke();
  }
  return { canvas, top, tall: canvas.height / scale };
}

/** Its shadow, made small so that it's soft when it's drawn at its size. */
function shadowOf(photo: HTMLCanvasElement, soft: number) {
  const canvas = document.createElement('canvas');
  const pad = 3;
  canvas.width = Math.ceil(photo.width / soft) + pad * 2;
  canvas.height = Math.ceil(photo.height / soft) + pad * 2;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(photo, pad, pad, canvas.width - pad * 2, canvas.height - pad * 2);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = '#4a3018';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  return { canvas, pad: pad / (canvas.width - pad * 2) };
}

export function FeatherFall({ at }: { /** Held at a moment, in seconds from when the page opened, for a picture of it. */ at?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dark = useDark(canvasRef);
  const phone = usePhone();
  const still = useReduced() || embedded;
  const colors = useInk(dark);
  // Him without the wall, so that the shadow falls behind him.
  const [him, setHim] = useState<HTMLImageElement>();
  // Seconds since the page opened, kept from one mode to the other.
  const clock = useRef(0);

  useEffect(() => {
    const img = new Image();
    img.onload = () => setHim(img);
    img.src = cutout;
    return () => void (img.onload = null);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const frame = canvas?.parentElement;
    if (!canvas || !ctx || !frame || !him) return;
    const held = at !== undefined;
    if (held) clock.current = at;
    else if (still || !isFirst()) clock.current = END;
    const wall = document.createElement('canvas');
    const behind = wall.getContext('2d')!;
    let [raf, then, w, h, left, over, size, long, dpr, enters] = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1];
    let made: { feather: Feather; photo: ReturnType<typeof photographed>; near: ReturnType<typeof shadowOf>; far: ReturnType<typeof shadowOf>; barbs: (ReturnType<typeof barbsOf>[number] & { wait: number; away: number; up: number; spin: number; sway: number })[] };

    /** Where it is with this much of the fall to go. */
    const pose = (gone: number) => {
      const unit = size / PHOTO;
      const rest = { x: left + REST.x * unit, y: over + REST.y * unit };
      const rock = gone * ROCKS * Math.PI * 2;
      const loosely = gone ** 0.75;
      // It keeps clear of his face on the way down, then slips in over his shoulder.
      const aside = 36 * unit * smooth(clamp(gone * 5)) + (phone ? size * 0.62 * smooth(clamp(gone * 1.5 - 0.3)) : 0);
      return {
        x: rest.x + aside + Math.sin(rock) * (30 + (phone ? 0 : 56) * clamp(gone * 3 - 1)) * unit * loosely,
        y: rest.y - (phone ? rest.y - 26 : rest.y + long * 0.6) * gone ** 1.5 - Math.sin(rock) ** 2 * 14 * unit * loosely,
        turn: REST.turn + Math.cos(rock) * 0.62 * loosely,
        // It shows more of its edge as it tips.
        edge: 1 - 0.5 * loosely * Math.abs(Math.sin(rock * 0.5 + 0.6)),
      };
    };
    const sun = sunlight(him);

    const measure = () => {
      const box = frame.getBoundingClientRect();
      // From the top of the section. On a phone there are words over the frame and room beside it, so there it comes in from the side.
      const top = phone ? box.top - 24 : (frame.closest('section')?.getBoundingClientRect().top ?? box.top - 200);
      // Never past the window's edge, or the page would scroll sideways.
      left = Math.min(ASIDE, box.left);
      over = box.top - top;
      w = Math.round(left + box.width + Math.min(ASIDE, document.documentElement.clientWidth - box.right));
      h = Math.round(over + box.height);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      Object.assign(canvas.style, { left: `${-left - frame.clientLeft}px`, top: `${-over - frame.clientTop}px`, width: `${w}px`, height: `${h}px` });
      if (size !== box.width) make(box.width);
      // The light waits for it to reach the photo.
      for (enters = 1; enters > 0; enters -= 0.01) {
        const { x, y } = pose(enters);
        if (y > over && x - long * 0.5 < left + size) break;
      }
    };
    const make = (width: number) => {
      size = width;
      wall.width = wall.height = Math.round(size * dpr);
      // On a small portrait it's a little larger for its size, or its barbs would be lost.
      long = Math.max(54, (LONG * size) / PHOTO);
      const feather = loose(1, WIDTH, 'barbs');
      drawn(feather, long);
      const photo = photographed(feather, long);
      const rand = random(5);
      // The tip is the first to go. Each is lifted its own way on the same air.
      const barbs = barbsOf(feather, long).map(b => ({ ...b, wait: (1 - b.u) * 0.56 + rand() * 0.1, away: (0.23 + rand() * 0.55) * long, up: (0.3 + rand() * 0.64) * long, spin: (rand() - 0.5) * 2.6, sway: rand() * 6 }));
      made = { feather, photo, near: shadowOf(photo.canvas, 10), far: shadowOf(photo.canvas, 26), barbs };
    };

    const render = (now: number) => {
      raf = 0;
      const dt = then ? Math.min(40, now - then) / 1000 : 0;
      then = now;
      if (!held) clock.current = Math.min(END, clock.current + dt);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (clock.current < END) draw();
      if (!held && clock.current < END) wake();
    };

    const draw = () => {
      const { feather, photo, near, far, barbs } = made;
      const unit = size / PHOTO;
      const gone = 1 - clamp((clock.current - WAIT) / FALL);
      const apart = clamp((clock.current - WAIT - FALL - LIE) / APART);
      const loosened = barbs.map(b => clamp((apart - b.wait) / 0.36));
      const { x, y, turn, edge } = pose(gone);
      /** How far off the wall it is. */
      const lift = clamp(gone * 2.4);

      const put = (on: CanvasRenderingContext2D, dx = 0, dy = 0) => {
        on.save();
        on.translate(x + dx, y + dy);
        on.scale(-1, 1);
        on.rotate(-turn);
        on.scale(1, edge);
        on.translate(-long * 0.5, 0);
        on.lineJoin = on.lineCap = 'round';
      };
      const shade = ({ canvas: soft, pad }: typeof near, on: CanvasRenderingContext2D, dx: number, dy: number, alpha: number) => {
        put(on, dx * unit, dy * unit);
        on.globalAlpha = alpha * (1 - clamp(apart * 2.2));
        on.drawImage(soft, -pad * long, photo.top - pad * long, long * (1 + pad * 2), photo.tall + pad * long * 2);
        on.restore();
      };
      const print = () => ctx.drawImage(photo.canvas, 0, photo.top, long, photo.tall);
      const [bx, by, inner] = [left + 1, over + 1, size - 2];

      // With nothing over it to come out from behind, it comes into sight.
      canvas.style.opacity = phone ? String(clamp((1 - gone) * 6)) : '';
      if (clock.current < WAIT) return;

      // On the page: a drawing.
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.rect(bx, by, inner, inner);
      ctx.clip('evenodd');
      if (!apart) {
        put(ctx);
        lay(ctx, feather, colors, dark);
        ctx.restore();
      }
      ctx.restore();

      // In the photo.
      ctx.save();
      ctx.beginPath();
      ctx.rect(bx, by, inner, inner);
      ctx.clip();
      // As much light as there is feather: it comes up while the feather comes in, and each barb that goes takes its share.
      const lit = smooth(clamp((enters - gone) / (enters * 0.6))) * (1 - loosened.reduce((sum, k) => sum + smooth(k), 0) / barbs.length);
      if (lit) {
        ctx.globalAlpha = lit;
        ctx.drawImage(sun(clock.current), bx, by, inner, inner);
        ctx.globalAlpha = 1;
      }
      behind.setTransform(1, 0, 0, 1, 0, 0);
      behind.globalCompositeOperation = 'source-over';
      behind.clearRect(0, 0, wall.width, wall.height);
      behind.setTransform(dpr, 0, 0, dpr, -left * dpr, -over * dpr);
      shade(far, behind, 26 * lift + 6, 34 * lift + 6, 0.18);
      behind.globalCompositeOperation = 'destination-out';
      behind.drawImage(him, bx, by, inner, inner);
      ctx.drawImage(wall, left, over, size, size);
      shade(near, ctx, 2 + 5 * lift, 4 + 9 * lift, 0.38 * (1 - lift));
      if (!apart) {
        put(ctx);
        print();
        ctx.restore();
      } else {
        // What's still on the shaft is one piece, so no seams show.
        const whole = new Path2D();
        barbs.forEach((b, i) => !loosened[i] && whole.addPath(b.vane));
        put(ctx);
        ctx.clip(whole);
        print();
        ctx.restore();
        // The shaft follows them down to the quill.
        put(ctx);
        ctx.globalAlpha = 1 - smooth(clamp((apart - 0.74) / 0.26));
        ctx.strokeStyle = '#d9c8a8';
        ctx.lineWidth = 0.009 * long;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(long * 0.97 * (1 - 0.88 * smooth(clamp((apart - 0.08) / 0.8))), 0);
        ctx.stroke();
        ctx.restore();
        barbs.forEach((b, i) => {
          const k = loosened[i];
          if (!k || k === 1) return;
          const far = k ** 1.4;
          put(ctx, -b.away * far + Math.sin(k * 5 + b.sway) * 5 * far, -b.up * far);
          ctx.translate(...b.mid);
          ctx.rotate(b.spin * far);
          ctx.scale(1 - 0.5 * k, 1 - 0.15 * k);
          ctx.translate(-b.mid[0], -b.mid[1]);
          ctx.globalAlpha = 1 - smooth(k);
          ctx.clip(b.vane);
          print();
          ctx.restore();
        });
      }
      ctx.restore();
    };
    const wake = () => {
      raf ||= requestAnimationFrame(render);
    };

    const resized = new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(now => {
        measure();
        render(now);
      });
    });
    resized.observe(frame);
    resized.observe(frame.closest('section') ?? frame);
    return () => {
      cancelAnimationFrame(raf);
      resized.disconnect();
    };
  }, [still, dark, phone, colors, at, him]);

  // Once it has been seen to fall, coming back from another page finds it gone.
  useEffect(() => () => void (clock.current >= WAIT && (first = false)), []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute max-w-none" />;
}

import { random } from '../dividing-field';
import { drawn, lay, loose, type Kind } from '../wings';
import { clamp, mix, smooth, toward, useStage, sheet, type Scene } from './stage';

// Feathers laid in order, the smallest first, along a rule with its places numbered, at the pace a line of code is typed: quick runs, and
// a pause now and then to think. A caret waits where the next one goes. The pointer lifts the ones it's over a little off the rule.

const kinds: Kind[] = ['barbs', 'half', 'blank', 'barbs', 'stock', 'half', 'blank', 'barbs'];

const scene: Scene = ({ colors, dark, phone }) => {
  const count = phone ? 14 : 28;
  const rand = random(41);
  const feathers = Array.from({ length: count }, (_, i) => loose(mix(0.34, 1, smooth(i / (count - 1)) * 0.55 + (i / (count - 1)) * 0.45), phone ? 0.16 : 0.13, kinds[i % kinds.length]));
  // When each is laid, in seconds from the start: keystrokes, with a longer pause every few.
  const at: number[] = [];
  let clock = 0.2;
  for (let i = 0; i < count; i++) {
    at.push(clock);
    clock += mix(0.07, 0.2, rand()) + (i % 7 === 6 ? mix(0.35, 0.6, rand()) : 0);
  }
  const up = feathers.map(() => 0);
  const font = getComputedStyle(document.documentElement).getPropertyValue('--font-sans').trim() || 'system-ui, sans-serif';
  let size = 0;
  let since = 0;
  return ({ ctx, w, h, t, dt, open, pointer, still }) => {
    const long = h * 0.66;
    if (long !== size) {
      size = long;
      feathers.forEach(f => drawn(f, long));
    }
    const wide = Math.min(w - (phone ? 32 : 120), 1000);
    const left = (w - wide) / 2;
    const base = h * 0.84;
    const gap = wide / count;
    if (open > 0.3) since += dt;
    const done = still ? count : at.filter(a => a <= since).length;

    // The rule, its places, and every fifth one numbered, as lines are.
    ctx.beginPath();
    ctx.moveTo(left - 12, base);
    ctx.lineTo(left + wide + 12, base);
    for (let i = 0; i <= count; i++) {
      const x = left + i * gap;
      ctx.moveTo(x, base);
      ctx.lineTo(x, base + (i % 5 ? 5 : 10));
    }
    ctx.stroke();
    ctx.fillStyle = colors.ink;
    ctx.globalAlpha = 0.7;
    ctx.font = `11px ${font}`;
    ctx.textAlign = 'center';
    for (let i = 0; i <= count; i += 5) ctx.fillText(String(i + 1), left + (i + 0.5) * gap, base + 24);
    ctx.globalAlpha = 1;

    feathers.forEach((f, i) => {
      if (i >= done) return;
      const x = left + (i + 0.5) * gap;
      const age = still ? 1 : clamp((since - at[i]) / 0.14);
      const over = pointer.on && Math.abs(pointer.x - x) < gap * 1.5 && pointer.y > base - f.length * long - 20 ? 1 - Math.abs(pointer.x - x) / (gap * 1.5) : 0;
      up[i] = mix(up[i], over * 14, toward(dt, 0.12));
      ctx.save();
      ctx.globalAlpha = age;
      ctx.translate(x, base - 3 - up[i] - (1 - smooth(age)) * 8);
      ctx.rotate(-Math.PI / 2 + Math.sin(t * 0.8 + i * 0.6) * 0.008 * (still ? 0 : 1));
      lay(ctx, f, colors, dark);
      ctx.restore();
    });

    // The caret, where the next one goes, or after the last. It blinks only while it waits.
    const next = Math.min(done, count);
    const cx = left + next * gap + (done >= count ? 6 : gap * 0.5);
    const typing = !still && done < count && since - (at[done - 1] ?? 0) < 0.25;
    if (still || typing || Math.floor(t / 0.53) % 2 === 0) {
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx, base - 4);
      ctx.lineTo(cx, base - 4 - Math.min(26, long * 0.12));
      ctx.stroke();
      ctx.lineWidth = 1;
    }
  };
};

export function Row() {
  return <canvas ref={useStage(scene, 1)} role="img" aria-label="Feathers laid in a row along a numbered rule, the smallest first, one at a time, with a caret where the next one goes" {...sheet} />;
}

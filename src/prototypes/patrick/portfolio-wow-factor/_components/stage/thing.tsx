import { useRef, useState, type CSSProperties } from 'react';
import type { Piece, Place } from './pieces';
import { Cast, hatchOf } from './hatch';
import styles from './stage.module.css';
import wow from '../wow.module.css';

// One thing on the table. Pressing it opens its film. Picking it up moves it, and it's left where it's dropped, a little askew,
// as things on a desk are.

export type Nudge = { x: number; y: number; turn: number; top: number };
let top = 1;

export function Thing({ piece: p, name, i, at, z, on, dim, arrive, nudge, button, onOver, onNote, onNudge, onOpen }: { piece: Piece; name?: string; i: number; at: Place; z: number; on: boolean; dim: boolean; arrive: boolean; nudge?: Nudge; button: (el: HTMLButtonElement | null) => void; onOver: (id: string | null) => void; onNote: (note: string | null) => void; onNudge: (by: Nudge) => void; onOpen: () => void }) {
  const held = useRef<{ x: number; y: number; from: Nudge; moved: boolean } | null>(null);
  const dropped = useRef(false);
  const [holding, setHolding] = useState(false);
  const [across, setAcross] = useState<number | null>(null);
  const native = p.native;
  const letGo = () => {
    dropped.current = !!held.current?.moved;
    held.current = null;
    setHolding(false);
  };
  return (
    <section
      aria-label={p.tag ?? name ?? 'Patrick Morgan'}
      className={`${styles.over} absolute ${dim ? 'opacity-20' : ''}`}
      style={{
        left: at.x,
        top: at.y,
        width: at.w,
        height: at.h,
        translate: nudge ? `${nudge.x}px ${nudge.y}px` : '0px 0px',
        rotate: `${nudge ? nudge.turn : 0}deg`,
        scale: holding ? '1.025' : '1',
        // What's under the pointer is over its neighbors.
        zIndex: on ? 9999 : nudge?.top,
        // It follows the hand exactly, and goes home one after another.
        transition: holding ? 'scale 160ms ease, rotate 260ms ease, opacity 320ms ease' : `translate 620ms cubic-bezier(0.22, 1, 0.36, 1) ${i * 28}ms, rotate 620ms cubic-bezier(0.22, 1, 0.36, 1) ${i * 28}ms, scale 260ms ease, opacity 320ms ease`,
      }}
    >
      {p.tag && (
        <p className={`${wow.tag} flex items-baseline justify-between gap-2 text-[13px] leading-4 text-foreground`}>
          <span className={`truncate bg-background underline decoration-1 underline-offset-[3px] transition-colors ${on ? 'decoration-foreground' : 'decoration-foreground/30'}`}>{p.tag}</span>
          <span aria-hidden="true" className={`shrink-0 bg-background transition-[translate,opacity] duration-200 motion-reduce:transition-none ${on ? '' : '-translate-x-1 opacity-50'}`}>→</span>
        </p>
      )}
      <div className={`size-full ${arrive ? wow.arrive : ''}`} style={{ '--turn': `${[-3, 2, -1.5, 4, -2, 2.5][i % 6]}deg`, '--dx': `${[10, -12, 8, -7][i % 4]}px`, '--dy': `${[12, 8, -9][i % 3]}px`, '--after': `${120 + i * 45}ms` } as CSSProperties}>
        {p.film && !p.bare && <Cast hatch={hatchOf(p.film)} up={on || holding} />}
        <div data-up={!!p.film && (on || holding)} className={`relative size-full ${styles.held} ${p.bare ? (p.tag ? '' : styles.clear) : `${wow.frame} overflow-hidden bg-background`}`}>
          <div inert={!!p.film} className="absolute top-0 left-0 origin-top-left" style={{ width: native, height: (at.h * native) / at.w, transform: `scale(${at.w / native})` }}>
            {p.show(on, on ? across : null)}
          </div>
        </div>
      </div>
      {p.film && (
        <button
          type="button"
          ref={button}
          tabIndex={p.id === 'epigraph' ? -1 : undefined}
          aria-label={`Open: ${name}`}
          className={`absolute inset-0 touch-none outline-offset-4 ${holding ? 'cursor-grabbing' : 'cursor-pointer'}`}
          onClick={() => {
            if (!dropped.current) onOpen();
            dropped.current = false;
          }}
          onPointerDown={e => {
            if (e.button !== 0) return;
            dropped.current = false;
            held.current = { x: e.clientX, y: e.clientY, from: nudge ?? { x: 0, y: 0, turn: 0, top: 0 }, moved: false };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={e => {
            const h = held.current;
            if (h) {
              const [dx, dy] = [e.clientX - h.x, e.clientY - h.y];
              if (!h.moved && Math.hypot(dx, dy) < 7) return;
              if (!h.moved) {
                h.moved = true;
                h.from = { ...h.from, top: ++top };
                setHolding(true);
                setAcross(null);
                onOver(null);
              }
              // It swings the way it's carried.
              onNudge({ x: h.from.x + dx / z, y: h.from.y + dy / z, turn: Math.max(-4, Math.min(4, h.from.turn + dx / z / 60)), top: h.from.top });
              return;
            }
            if (e.pointerType !== 'mouse') return;
            const box = e.currentTarget.getBoundingClientRect();
            const x = Math.max(0, Math.min(1, (e.clientX - box.left) / box.width));
            if (p.says) {
              setAcross(x);
              onNote(p.says(x));
            }
          }}
          onPointerUp={letGo}
          onPointerCancel={letGo}
          onPointerEnter={e => e.pointerType === 'mouse' && !held.current && onOver(p.id)}
          onPointerLeave={() => {
            onOver(null);
            onNote(null);
            setAcross(null);
          }}
          onFocus={e => e.currentTarget.matches(':focus-visible') && onOver(p.id)}
          onBlur={() => onOver(null)}
        />
      )}
    </section>
  );
}

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { RESTS_AT, STATIONS } from '../_data/stations';
import { clampTune, heardAt } from '../_lib/band';
import { RadioSound } from '../_lib/radioSound';
import { pictured } from '../_lib/gl';
import css from './radio.module.css';

// The drawing is 1000 wide. The dial's scale runs between these two x's.
const SCALE = { from: 232, to: 638 };
const EYE = { x: 735, y: 405, r: 30 };
const OVID = 'He sets his mind to unknown arts, and makes nature new';
const MARKS = [55, 60, 70, 80, 100, 120, 140, 160];

const needleX = (tune: number) => SCALE.from + tune * (SCALE.to - SCALE.from);

/** The eye's shadow: a wedge that closes as a station comes in. */
function shadow(strength: number, flutter = 0) {
  const half = ((4 + 56 * (1 - strength) + flutter) * Math.PI) / 180;
  const a = Math.PI / 2 - half;
  const b = Math.PI / 2 + half;
  const at = (angle: number) => `${(EYE.x + EYE.r * Math.cos(angle)).toFixed(1)} ${(EYE.y + EYE.r * Math.sin(angle)).toFixed(1)}`;
  return `M${EYE.x} ${EYE.y}L${at(a)}A${EYE.r} ${EYE.r} 0 0 1 ${at(b)}Z`;
}

function useStill() {
  const [still, setStill] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setStill(query.matches);
    query.addEventListener('change', change);
    return () => query.removeEventListener('change', change);
  }, []);
  return still;
}

/** `onPower` hands the switch to a view that has its own sound; `bare` leaves out the room, for a radio set in another scene. */
export function Radio({ bare = false, onPower }: { bare?: boolean; onPower?: () => void } = {}) {
  const [on, setOn] = useState(pictured);
  const [tune, setTune] = useState(RESTS_AT);
  const still = useStill();
  const sound = useRef<RadioSound | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const wedge = useRef<SVGPathElement>(null);
  const breath = useRef<SVGEllipseElement>(null);
  const tuneNow = useRef(tune);
  const drag = useRef<{ x: number; y: number; per: number; fine: boolean } | null>(null);

  useEffect(() => () => sound.current?.dispose(), []);

  const turnTo = useCallback((next: number) => {
    const to = clampTune(next);
    tuneNow.current = to;
    setTune(to);
    sound.current?.tune(to);
  }, []);

  const power = useCallback(() => {
    if (onPower) {
      setOn(true);
      onPower();
      return;
    }
    sound.current ??= new RadioSound();
    const next = !sound.current.on;
    sound.current.power(next, tuneNow.current);
    setOn(next);
  }, [onPower]);

  // The cloth moves with the speaker, and the eye flutters with it.
  useEffect(() => {
    if (!on || still) {
      wedge.current?.setAttribute('d', shadow(heardAt(tune).eye));
      if (breath.current) breath.current.style.opacity = '0';
      return;
    }
    let frame = 0;
    let eased = 0;
    const draw = () => {
      const level = sound.current?.level() ?? 0;
      eased += (level - eased) * 0.35;
      wedge.current?.setAttribute('d', shadow(heardAt(tuneNow.current).eye, (eased - 0.3) * 10));
      if (breath.current) {
        breath.current.style.opacity = String(Math.min(0.5, eased * 0.7));
        breath.current.style.transform = `scale(${1 + eased * 0.035})`;
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [on, still, tune]);

  const grab = (fine: boolean) => (event: PointerEvent<SVGGElement>) => {
    const width = svg.current?.getBoundingClientRect().width || 1000;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY, per: 1000 / width, fine };
  };
  const pull = (event: PointerEvent<SVGGElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = (event.clientX - d.x) * d.per;
    const dy = (event.clientY - d.y) * d.per;
    d.x = event.clientX;
    d.y = event.clientY;
    // The glass moves the needle with the finger; the knob is geared down, for finding the middle of a station.
    turnTo(tuneNow.current + (d.fine ? (dx - dy) / 1500 : dx / (SCALE.to - SCALE.from)));
  };
  const release = () => {
    drag.current = null;
  };

  const keys = (event: KeyboardEvent<SVGGElement>) => {
    const step = event.shiftKey ? 0.02 : 0.003;
    const by: Record<string, number> = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: 0.05, PageDown: -0.05 };
    if (event.key === 'Home') turnTo(0);
    else if (event.key === 'End') turnTo(1);
    else if (event.key in by) turnTo(tuneNow.current + by[event.key]!);
    else return;
    event.preventDefault();
  };
  const press = (event: KeyboardEvent<SVGGElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    power();
  };

  const heard = heardAt(tune);
  const tuned = heard.strength > 0.55;
  const hearing = tuned ? `${heard.station.name}, ${heard.station.says}` : heard.carrier > 0.5 ? 'A keyed signal' : heard.farOff > 0.5 ? 'Something far off' : 'Between stations';
  const x = needleX(tune);

  return (
    <main className={`${bare ? css.bare : css.room} ${on ? css.on : ''}`} onWheel={event => on && turnTo(tuneNow.current + event.deltaY * 0.00025)}>
      <svg ref={svg} className={css.set} viewBox="0 0 1000 640" role="group" aria-label="An old radio">
        <defs>
          <linearGradient id="rw-wood" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5a3a22" />
            <stop offset="0.5" stopColor="#3b2414" />
            <stop offset="1" stopColor="#1f120a" />
          </linearGradient>
          <filter id="rw-grain" x="0" y="0" width="1" height="1">
            <feTurbulence type="fractalNoise" baseFrequency="0.006 0.16" numOctaves="3" seed="7" />
            <feColorMatrix values="0 0 0 0 0.08  0 0 0 0 0.04  0 0 0 0 0.02  0 0 0 -1.5 1.1" />
            <feComposite in2="SourceGraphic" operator="in" />
          </filter>
          <pattern id="rw-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="7" stroke="#dccbad" strokeOpacity="0.34" strokeWidth="1.6" />
          </pattern>
          <pattern id="rw-weave" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
            <line x1="0" y1="0" x2="0" y2="7" stroke="#dccbad" strokeOpacity="0.1" strokeWidth="1.2" />
          </pattern>
          <radialGradient id="rw-paper" cx="0.5" cy="0.5" r="0.75">
            <stop offset="0" stopColor="#f6e6bf" />
            <stop offset="0.55" stopColor="#e3cd9c" />
            <stop offset="1" stopColor="#a8854f" />
          </radialGradient>
          <linearGradient id="rw-brass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#d9bb7c" />
            <stop offset="0.5" stopColor="#a8854f" />
            <stop offset="1" stopColor="#6e5430" />
          </linearGradient>
          <radialGradient id="rw-knob" cx="0.38" cy="0.3" r="0.9">
            <stop offset="0" stopColor="#4a3526" />
            <stop offset="0.6" stopColor="#1e140d" />
            <stop offset="1" stopColor="#0c0705" />
          </radialGradient>
          <radialGradient id="rw-eye" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#0c3a17" />
            <stop offset="0.3" stopColor="#3fe06a" />
            <stop offset="0.8" stopColor="#b9ffb0" />
            <stop offset="1" stopColor="#2c9c49" />
          </radialGradient>
          <radialGradient id="rw-warm" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#ffc873" stopOpacity="0.55" />
            <stop offset="1" stopColor="#ffc873" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="rw-cone" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#f3dfb4" stopOpacity="0.5" />
            <stop offset="1" stopColor="#f3dfb4" stopOpacity="0" />
          </radialGradient>
          <clipPath id="rw-window">
            <rect x="200" y="335" width="470" height="140" rx="14" />
          </clipPath>
        </defs>

        {/* What the dial's light falls on. */}
        <g className={css.cast}>
          <ellipse cx="500" cy="590" rx="520" ry="46" fill="url(#rw-warm)" opacity="0.5" />
        </g>
        <ellipse cx="500" cy="574" rx="440" ry="16" fill="#000" opacity="0.6" />

        <g className={css.cabinet}>
          <rect x="96" y="552" width="90" height="20" rx="6" fill="#120a06" />
          <rect x="814" y="552" width="90" height="20" rx="6" fill="#120a06" />
          <rect x="40" y="40" width="920" height="520" rx="58" fill="url(#rw-wood)" />
          <rect x="40" y="40" width="920" height="520" rx="58" fill="#fff" filter="url(#rw-grain)" opacity="0.75" />
          <rect x="41.5" y="41.5" width="917" height="517" rx="56.5" fill="none" stroke="#8a6238" strokeOpacity="0.5" strokeWidth="3" />
          <rect x="54" y="54" width="892" height="492" rx="46" fill="none" stroke="#000" strokeOpacity="0.35" strokeWidth="2" />

          {/* The grille: cloth, hatched. */}
          <rect x="88" y="84" width="824" height="216" rx="30" fill="#0e0906" />
          <rect x="88" y="84" width="824" height="216" rx="30" fill="url(#rw-weave)" />
          <rect x="88" y="84" width="824" height="216" rx="30" fill="url(#rw-hatch)" />
          <ellipse ref={breath} className={css.breath} cx="500" cy="192" rx="250" ry="104" fill="url(#rw-cone)" />
          <rect x="88" y="84" width="824" height="216" rx="30" fill="none" stroke="url(#rw-brass)" strokeWidth="5" />
          <rect x="94" y="90" width="812" height="204" rx="25" fill="none" stroke="#000" strokeOpacity="0.55" strokeWidth="3" />

          {/* The dial. */}
          <g className={css.glass} onPointerDown={grab(false)} onPointerMove={pull} onPointerUp={release} onPointerCancel={release} aria-hidden="true">
            <rect x="200" y="335" width="470" height="140" rx="14" fill="url(#rw-paper)" />
            <g clipPath="url(#rw-window)">
              <text x="435" y="362" textAnchor="middle" fontSize="12" className={css.print} letterSpacing="0.42em">
                UNKNOWN ARTS
              </text>
              <line x1={SCALE.from} y1="392" x2={SCALE.to} y2="392" stroke="#3a2a1c" strokeWidth="1.5" />
              {Array.from({ length: 57 }, (_, i) => {
                const at = SCALE.from + (i / 56) * (SCALE.to - SCALE.from);
                const long = i % 8 === 0;
                return <line key={i} x1={at} y1="392" x2={at} y2={long ? 378 : i % 4 === 0 ? 383 : 387} stroke="#3a2a1c" strokeWidth={long ? 1.6 : 1} />;
              })}
              {MARKS.map((mark, i) => (
                <text key={mark} x={SCALE.from + (i / 7) * (SCALE.to - SCALE.from)} y="410" textAnchor="middle" fontSize="12.5" className={css.print}>
                  {mark}
                </text>
              ))}
              {STATIONS.map(station => (
                <g key={station.id}>
                  <path d={`M${needleX(station.at)} 424l-5 8h10z`} fill="#3a2a1c" />
                  <text x={needleX(station.at)} y="452" textAnchor="middle" fontSize="17" fontStyle="italic" className={css.print}>
                    {station.name}
                  </text>
                </g>
              ))}
              <rect className={css.shade} x="200" y="335" width="470" height="140" fill="#0a0604" />
              <g className={css.needle}>
                <line x1={x} y1="337" x2={x} y2="473" stroke="#ff7a3c" strokeOpacity="0.35" strokeWidth="6" />
                <line x1={x} y1="337" x2={x} y2="473" stroke="#b3261e" strokeWidth="2.2" />
              </g>
              {/* Glass over all of it. */}
              <path d="M200 335h470v38C520 392 340 380 200 420z" fill="#fff" opacity="0.07" />
            </g>
            <rect x="200" y="335" width="470" height="140" rx="14" fill="none" stroke="url(#rw-brass)" strokeWidth="5" />
            <rect x="204" y="339" width="462" height="132" rx="11" fill="none" stroke="#000" strokeOpacity="0.5" strokeWidth="2" />
          </g>

          {/* The tuning eye. */}
          <circle cx={EYE.x} cy={EYE.y} r={EYE.r + 9} fill="url(#rw-brass)" />
          <circle cx={EYE.x} cy={EYE.y} r={EYE.r + 3} fill="#050a06" />
          <g className={css.eye} aria-hidden="true">
            <circle cx={EYE.x} cy={EYE.y} r={EYE.r} fill="url(#rw-eye)" />
            <path ref={wedge} d={shadow(heard.eye)} fill="#06200d" />
            <circle cx={EYE.x} cy={EYE.y} r="8" fill="#030604" />
          </g>

          {/* Off and on. */}
          <g className={css.switch} role="button" tabIndex={0} aria-pressed={on} aria-label="Power" onClick={power} onKeyDown={press}>
            <circle cx="125" cy="405" r="56" fill="#000" opacity="0.45" />
            <g className={css.turns} style={{ transform: `rotate(${on ? 38 : -38}deg)` }}>
              <circle cx="125" cy="405" r="50" fill="url(#rw-knob)" />
              <circle cx="125" cy="405" r="47" fill="none" stroke="#000" strokeOpacity="0.6" strokeWidth="5" strokeDasharray="3 5" />
              <circle cx="125" cy="405" r="30" fill="none" stroke="#6e5430" strokeOpacity="0.7" strokeWidth="1.5" />
              <line x1="125" y1="361" x2="125" y2="381" stroke="#e3cd9c" strokeWidth="3.5" strokeLinecap="round" />
            </g>
            <circle className={css.ring} cx="125" cy="405" r="59" />
          </g>
          <text x="125" y="492" textAnchor="middle" fontSize="11" className={css.engraved}>
            OFF · ON
          </text>

          {/* Tuning. */}
          <g
            className={css.knob}
            role="slider"
            tabIndex={0}
            aria-label="Tuning"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(tune * 100)}
            aria-valuetext={hearing}
            onPointerDown={grab(true)}
            onPointerMove={pull}
            onPointerUp={release}
            onPointerCancel={release}
            onKeyDown={keys}
          >
            <circle cx="865" cy="405" r="56" fill="#000" opacity="0.45" />
            <g className={css.turns} style={{ transform: `rotate(${tune * 1440}deg)` }}>
              <circle cx="865" cy="405" r="50" fill="url(#rw-knob)" />
              <circle cx="865" cy="405" r="47" fill="none" stroke="#000" strokeOpacity="0.6" strokeWidth="5" strokeDasharray="3 5" />
              <circle cx="865" cy="405" r="30" fill="none" stroke="#6e5430" strokeOpacity="0.7" strokeWidth="1.5" />
              <circle cx="865" cy="372" r="4" fill="#e3cd9c" />
            </g>
            <circle className={css.ring} cx="865" cy="405" r="59" />
          </g>
          <text x="865" y="492" textAnchor="middle" fontSize="11" className={css.engraved}>
            TUNING
          </text>

          {/* The maker's plate. */}
          <rect x="296" y="497" width="408" height="34" rx="4" fill="url(#rw-brass)" />
          <rect x="299" y="500" width="402" height="28" rx="2.5" fill="none" stroke="#3a2a1c" strokeOpacity="0.45" />
          <circle cx="308" cy="514" r="2" fill="#3a2a1c" opacity="0.6" />
          <circle cx="692" cy="514" r="2" fill="#3a2a1c" opacity="0.6" />
          <text x="500" y="519" textAnchor="middle" fontSize="13.5" fontStyle="italic" className={css.print}>
            {OVID}
          </text>
        </g>

        {/* The lamp behind the dial, spilling onto the wood. */}
        <g className={css.cast} pointerEvents="none">
          <ellipse cx="435" cy="405" rx="330" ry="130" fill="url(#rw-warm)" opacity="0.35" style={{ mixBlendMode: 'screen' }} />
        </g>
      </svg>

      <p className={css.says} aria-live="polite" hidden={bare && on}>
        {on ? (
          tuned ? (
            <>
              <b>{heard.station.name}</b> · {heard.station.says}
            </>
          ) : (
            hearing
          )
        ) : (
          <button type="button" className={css.start} onClick={power}>
            Turn it on
          </button>
        )}
      </p>
    </main>
  );
}

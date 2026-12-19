import { useEffect, useRef, useState } from 'react';
import { useDark, useReduced } from '@/systems/website/components/theme-hooks';
import home from '../../hosted-media/in-home.mp4';
import homeStill from '../../hosted-media/in-home.jpg';
import homeDark from '../../hosted-media/in-home-dark.mp4';
import homeStillDark from '../../hosted-media/in-home-dark.jpg';
import tide from '../../hosted-media/tide.mp4';
import tideStill from '../../hosted-media/tide.jpg';
import tideDark from '../../hosted-media/tide-dark.mp4';
import tideStillDark from '../../hosted-media/tide-dark.jpg';
import systems from '../../hosted-media/in-systems.mp4';
import systemsStill from '../../hosted-media/in-systems.jpg';
import systemsDark from '../../hosted-media/in-systems-dark.mp4';
import systemsStillDark from '../../hosted-media/in-systems-dark.jpg';
import visuals from '../../hosted-media/in-visuals.mp4';
import visualsStill from '../../hosted-media/in-visuals.jpg';
import visualsDark from '../../hosted-media/in-visuals-dark.mp4';
import visualsStillDark from '../../hosted-media/in-visuals-dark.jpg';
import { serif } from '../book';
import { caption } from '../grid';

// Design Studio in use: a film for each of its four places, one at a time, on real work. Home ends by opening Tide, a small clock made in it
// for this, and that's the one Prototypes goes on to design. The line under the film says what's happening in it, and the four names are the way between them.

type Place = { name: string; says: string; light: [string, string]; dark: [string, string]; beats: { at: number; says: string }[] };
const places: Place[] = [
  {
    name: 'Home',
    says: 'Design Studio’s front page: featured work opening up close, then a search that opens a prototype',
    light: [home, homeStill],
    dark: [homeDark, homeStillDark],
    beats: [
      { at: 0, says: 'The best work, up front' },
      { at: 11.27, says: 'Everything else, a few keys away' },
    ],
  },
  {
    name: 'Prototypes',
    says: 'A clock being designed in Design Studio: its brief, the working clock, its dials, and nine versions of it on a canvas',
    light: [tide, tideStill],
    dark: [tideDark, tideStillDark],
    beats: [
      { at: 0, says: 'Write it down' },
      { at: 6.2, says: 'Make it real' },
      { at: 12.9, says: 'Tune it by feel' },
      { at: 23.95, says: 'Compare every version' },
    ],
  },
  {
    name: 'Systems',
    says: 'A design system in Design Studio: its colors and type, its live components, and then a second system',
    light: [systems, systemsStill],
    dark: [systemsDark, systemsStillDark],
    beats: [
      { at: 0, says: 'The colors and type' },
      { at: 9.28, says: 'The components, live' },
      { at: 21.66, says: 'Another system, right beside it' },
    ],
  },
  {
    name: 'Visuals',
    says: 'Pictures for a case study in Design Studio: all of them together, seven versions of one, and one piece of art at two sizes',
    light: [visuals, visualsStill],
    dark: [visualsDark, visualsStillDark],
    beats: [
      { at: 0, says: 'Every picture for a case study' },
      { at: 7.4, says: 'Every version, and the one picked' },
      { at: 16.38, says: 'One piece of art at each size' },
    ],
  },
];

export function InUse() {
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const bars = useRef<(HTMLElement | null)[]>([]);
  const reduced = useReduced();
  const dark = useDark(root);
  const [at, setAt] = useState(0);
  const [beat, setBeat] = useState(0);
  // One that was asked for stays. Otherwise each goes on to the next.
  const [stay, setStay] = useState(false);
  const [seen, setSeen] = useState(false);
  // What the visitor last chose. Until then it plays, unless they've asked for less motion.
  const [chosen, setChosen] = useState<boolean | null>(null);
  const playing = chosen ?? !reduced;
  const embed = document.documentElement.dataset.previewSurface === 'embed';
  const place = places[at];
  const [film, still] = dark ? place.dark : place.light;

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const watch = new IntersectionObserver(([entry]) => setSeen(entry.intersectionRatio >= 0.35), { threshold: [0, 0.35, 1] });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    const el = video.current;
    if (!el || embed) return;
    if (!playing || !seen) return el.pause();
    void el.play().catch(() => {});
    let raf = 0;
    const tick = () => {
      setBeat(Math.max(0, places[at].beats.findLastIndex(b => el.currentTime >= b.at)));
      bars.current.forEach((bar, k) => bar && (bar.style.transform = `scaleX(${k === at && el.duration ? el.currentTime / el.duration : 0})`));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, seen, embed, film, at]);

  const go = (i: number) => {
    setBeat(0);
    setAt(i);
  };
  return (
    <div ref={root}>
      <button type="button" aria-label={playing ? 'Pause the film' : 'Play the film'} onClick={() => setChosen(!playing)} className="group relative block w-full cursor-pointer overflow-hidden border border-foreground/20">
        <video
          ref={video}
          src={embed ? undefined : film}
          poster={still}
          muted
          loop={stay}
          onEnded={() => go((at + 1) % places.length)}
          playsInline
          preload="metadata"
          aria-label={place.says}
          className="block aspect-[16/10] w-full object-cover"
        />
        <span className={`absolute right-0 bottom-0 bg-(--brand-stock) px-4 py-2.5 text-[14px] text-(--brand-on-stock) transition-opacity ${playing ? 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100' : ''}`}>{playing ? 'Pause' : 'Play'}</span>
      </button>
      <p className={`${caption} mt-3`}>{place.beats[beat]?.says}</p>
      <ol className="mt-6 grid grid-cols-2 gap-x-5 gap-y-7 md:mt-8 md:grid-cols-4">
        {places.map((p, i) => (
          <li key={p.name}>
            <button
              type="button"
              aria-pressed={at === i}
              onClick={() => {
                setStay(true);
                setChosen(true);
                if (i === at && video.current) video.current.currentTime = 0;
                go(i);
              }}
              className="group block w-full cursor-pointer text-left"
            >
              <span className="relative block h-px bg-foreground/20">
                <i ref={el => void (bars.current[i] = el)} className="absolute inset-x-0 -top-px h-[3px] origin-left bg-(--pen)" style={{ transform: 'scaleX(0)' }} />
              </span>
              <span className={`${serif} mt-4 block text-[1.1875rem] leading-tight decoration-foreground/40 underline-offset-4 transition-colors group-hover:underline ${at === i ? '' : 'text-muted-foreground'}`}>{p.name}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

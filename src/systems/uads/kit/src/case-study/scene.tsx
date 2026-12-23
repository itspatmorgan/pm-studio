import { Fragment, createContext, useContext, type Context, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { AnimatePresence, animate, cubicBezier, motion, useMotionValue, useTransform, type MotionValue } from 'motion/react';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowReloadHorizontalIcon, Cursor01Icon, PauseIcon, PlayIcon } from '@hugeicons/core-free-icons';
import { usePhone } from '../hooks';
// Demos take their scene API from here, the phone breakpoint included.
export { usePhone };
import { useDemoLoop } from './useDemoLoop';
import { NativeStage, PHONE_ZOOM } from './NativeStage';
import { EASE, PAYOFF_HOLD_MS, SEAM_FADE_MS, travelTime } from './motion';
import './case-study.css';

// Scene plumbing for case-study demos, first built for the Sublime screens. A scene starts when it scrolls into view. By default it cycles: the last step holds for its
// time, then the frame fades out and the scene starts again from its first frame, since a flow's last screen rarely tells the whole
// story. A scene whose end state is the point (`loop: false`) plays once and holds it, with Replay. Reduced motion lands on the last frame.

export function useScene(timings: readonly number[], captions: readonly string[], { loop: cycle = true }: { loop?: boolean } = {}) {
  const loop = useDemoLoop(timings, 0, false, true);
  // In development, flag a scene with no frame held long enough to read as its payoff (agents/context/motion.md, Timing).
  useEffect(() => {
    if (import.meta.env.DEV && Math.max(...timings) < PAYOFF_HOLD_MS) console.warn(`Scene "${captions[captions.length - 1]}": no step holds ${PAYOFF_HOLD_MS}ms for its payoff.`);
  }, [timings]);
  const [fade, setFade] = useState(false);
  // Each replay is a new take: keying the screen on it remounts it, so entrances and count-ups run again from the start.
  const [take, setTake] = useState(0);
  // Each jump restarts the current chapter's progress bar.
  const [cut, setCut] = useState(0);
  const done = loop.step === timings.length - 1;
  // Chapters: a run of steps that share a caption. Each gets a segment in the progress bar, and its caption shows under the stage.
  const beats = captions.reduce<{ start: number; caption: string; duration: number }[]>((list, caption, i) => {
    const last = list[list.length - 1];
    if (last && last.caption === caption) last.duration += timings[i];
    else list.push({ start: i, caption, duration: timings[i] });
    return list;
  }, []);
  const beat = beats.reduce((current, b, i) => (b.start <= loop.step ? i : current), 0);
  const replay = () => {
    setFade(true);
    window.setTimeout(() => { loop.replay(); setTake(n => n + 1); setCut(n => n + 1); setFade(false); }, SEAM_FADE_MS);
  };
  // The loop hook stops on the last step; a cycling scene holds it for its time, then restarts with a fade rather than stepping backward.
  const last = timings[timings.length - 1];
  useEffect(() => {
    if (!cycle || !done || !loop.playing || !loop.visible || loop.reduced) return;
    const timer = window.setTimeout(replay, last);
    return () => window.clearTimeout(timer);
  }, [cycle, done, loop.playing, loop.visible, loop.reduced, last, take, cut]);
  const jumpTo = (i: number) => {
    if (i === 0) { replay(); return; }
    setCut(n => n + 1);
    if (loop.reduced) loop.choose(beats[i].start); else loop.jump(beats[i].start);
  };
  return { ...loop, done, cycle, fade, take, cut, replay, beats, beat, caption: captions[loop.step], jumpTo };
}
export type Scene = ReturnType<typeof useScene>;

/** Lays out children at `width` source pixels and scales them to fill `to` frame pixels. */
export function Zoom({ width, to = 1020, children, style, zoomRef }: { width: number; to?: number; children: ReactNode; style?: CSSProperties; zoomRef?: RefObject<HTMLDivElement | null> }) {
  return <div className="cs-zoom" ref={zoomRef} style={{ width, transform: `scale(${to / width})`, ...style }}>{children}</div>;
}

/** Stage geometry, in stage pixels: a 1240 px stage with the card inset 64 px, so a 1000 px screen renders at about its true size on a
 *  laptop. The card bleeds off the stage's bottom edge, as a page that goes on; a `contained` screen that ends sits whole inside the
 *  stage instead. Phones get the same stage (see `phoneCrop`).
 *  With an `address`, the stage is a browser window: 16 by 9, square, and the screen's only container. The page under its bar ends at
 *  the window's edge and scrolls, as the product does. A `sheet` is the same frame on the same ground with no bar, for a scene that draws an idea
 *  rather than showing a product.
 *  An `address` left empty is a window whose bar says nothing. A sheet with a `tall` shape is drawn at that instead on a phone, in its own
 *  pixels, where the wide drawing would be too small to read; its scene lays itself out for it when `stage.tall` is set. */
const WINDOW = { width: 1240, height: 698, inset: 0, top: 36, ring: 0, bottom: 0 };
const SHEET = { ...WINDOW, top: 0 };
/** Whether what holds a scene has room for a tall one. A row of wide frames says it hasn't, so each scene in it keeps its wide shape.
 *  Registered once per page, as TourHost is. */
const roomKey = Symbol.for('@unknown-arts/kit/case-study/tall-room');
export const TallRoom: Context<boolean> = ((globalThis as Record<symbol, unknown>)[roomKey] ??= createContext(true)) as never;
export function useStage({ wide: across, height = 760, contained = false, address, sheet = false, tall: upright }: { wide: number; height?: number; contained?: boolean; address?: string; sheet?: boolean; tall?: { width: number; height: number } }) {
  const format = useContext(FormatContext);
  const phone = usePhone() && !format;
  const tall = useContext(TallRoom) && phone && sheet ? upright : undefined;
  const wide = tall?.width ?? across;
  const g = format
    ? { width: format.width, height: format.height, inset: format.inset, top: format.top, ring: format.ring, bottom: contained ? format.inset : 0 }
    : address !== undefined ? WINDOW : tall ? { ...SHEET, ...tall } : sheet ? SHEET : { width: 1240, height, inset: 64, top: 64, ring: 16, bottom: contained ? 64 : 0 };
  const card = g.width - g.inset * 2;
  return { phone, tall: !!tall, address: format ? undefined : address, sheet: sheet && !format, W: wide, g, card, box: { width: wide, height: (g.height - g.top - g.bottom) * wide / card } };
}

/** A format outside the site, such as a slide or a social post: the stage's size and the card's inset, top and ring, in that format's
 *  pixels. Scenes don't know about formats. Under a FormatContext, `useStage` lays the same screen out for the format, and SceneFrame
 *  drops the tour and draws the stage at exactly the format's size, so the visual library (src/visuals) can render and record it. A
 *  `crop`, in stage pixels, shows one region of the stage up close (a detail). Without the context, the site's stage is unchanged. */
export type Format = { width: number; height: number; inset: number; top: number; ring: number; crop?: { x: number; y: number; width: number; height: number } };
export const FormatContext = createContext<Format | null>(null);
export type Stage = ReturnType<typeof useStage>;

/** What a phone zooms to: a point or rect in source pixels as the card shows them, set at the zoomed frame's left edge, center or right
 *  edge (a little room either side). A rect's top sits near the frame's top; a centered point sits a little above its middle. `zoom`
 *  eases off PHONE_ZOOM when the step's subject is wider than a closer look allows. */
export type Focus = { x: number; y: number; w?: number; align?: 'start' | 'center' | 'end'; zoom?: number };
/** A phone's view of a stage: the whole stage at its desktop proportions, or with a `focus`, zoomed in (PHONE_ZOOM unless the focus
 *  says otherwise), same proportions. */
export function phoneCrop(focus: Focus | null, { g, card, W }: Stage) {
  if (!focus) return { x: 0, y: 0, width: g.width, height: g.height };
  const zoom = focus.zoom ?? PHONE_ZOOM;
  const k = card / W, width = g.width / zoom, height = g.height / zoom, span = width / k;
  const { x, y, w = 0, align = 'start' } = focus;
  const room = 24 / k;
  const left = align === 'start' ? x - room : align === 'end' ? x + w + room - span : x + w / 2 - span / 2;
  const top = align === 'center' ? y - height / k * .4 : y - room;
  const clamp = (v: number, hi: number) => Math.round(Math.min(Math.max(0, v), hi));
  return { x: clamp(g.inset + left * k, g.width - width), y: clamp(g.top + top * k, g.height - height), width, height };
}
/** The focus for a measured rect (or point) once the camera is at `view`. */
export function onCard(r: { x: number; y: number; w?: number } | null, view: View, align: Focus['align'] = 'start', zoom?: number): Focus | null {
  return r && { x: (r.x - view.x) * view.s, y: (r.y - view.y) * view.s, w: (r.w ?? 0) * view.s, align, zoom };
}

/** A scene: the stage, with the product card bleeding off its bottom edge and fading out, then the chapter captions and progress. On a
 *  phone the first step shows the whole stage; later steps zoom to `focus` (see `phoneCrop`), and the view eases between them. Reduced
 *  motion keeps the whole stage. A `bar` (a view toggle, say) sits inside the stage above the card, at its own size on every screen. */
export function SceneFrame({ scene, stage, label, title, size = 'wide', controls = true, focus = null, bar, children }: { scene: Scene; stage: Stage; label: string; title: string; size?: 'wide' | 'normal'; controls?: boolean; focus?: Focus | null; bar?: ReactNode; children: ReactNode }) {
  const { g, card } = stage;
  const format = useContext(FormatContext);
  const framed = stage.address !== undefined;
  const screen = (crop?: Format['crop']) => <NativeStage width={g.width} height={g.height} crop={crop}>
    {framed || stage.sheet ? <div className={`cs-window ${stage.sheet ? 'cs-sheet' : ''}`}>
      {framed && <div className="cs-window-bar" style={{ height: g.top }}><i /><i /><i /><span>{stage.address}</span></div>}
      <div className="cs-window-page"><PointerScale.Provider value={stage.W / FULL}><Zoom key={scene.take} width={stage.W} to={card}>{children}</Zoom></PointerScale.Provider></div>
    </div> : <div className={`cs-shell ${g.bottom ? 'is-contained' : ''}`} style={{ left: g.inset - g.ring, top: g.top - g.ring, bottom: g.bottom ? g.bottom - g.ring : 0, width: card + g.ring * 2, padding: g.bottom ? g.ring : `${g.ring}px ${g.ring}px 0` }}>
      <div className="cs-card">
        <Zoom key={scene.take} width={stage.W} to={card}>{children}</Zoom>
      </div>
    </div>}
  </NativeStage>;
  // In a format, the stage alone at the format's size: no tour, and what the recorder needs to know about the scene's playback.
  if (format) return <figure className={`cs-scene ${scene.fade ? 'cs-loop-reset' : ''}`} ref={scene.ref as RefObject<HTMLElement>} aria-label={label} data-cycle={scene.cycle} data-done={scene.done} data-step={scene.step} data-steps={scene.count}>
    <div className="cs-stage texture-bg cs-frame vl-stage" style={{ '--vl-ring': `${g.ring}px` } as CSSProperties}>
      {bar && !format.crop && <div className="cs-stage-bar">{bar}</div>}
      {screen(format.crop)}
    </div>
    <figcaption className="sr-only">{scene.caption}</figcaption>
  </figure>;
  return <figure className={`cs-scene ${scene.fade ? 'cs-loop-reset' : ''}`} ref={scene.ref as RefObject<HTMLElement>} aria-label={label}>
    <div className={`cs-stage texture-bg cs-frame is-${size} ${framed || stage.sheet ? 'is-window' : ''}`}>
      {bar && <div className="cs-stage-bar">{bar}</div>}
      {screen(stage.phone ? phoneCrop(scene.step > 0 && !scene.reduced ? focus : null, stage) : undefined)}
    </div>
    {controls ? <SceneTour scene={scene} title={title} /> : <figcaption className="sr-only">{scene.caption}</figcaption>}
  </figure>;
}

/** A scene on the plain stage: the product frame sits on the texture with the stage's own padding, and the tour runs under it. For
 *  demos laid out by their own component (Query Builder, Expansion) rather than in the Sublime card. Each take remounts the content, so a
 *  replay starts from its first frame instead of animating backward. */
export function DemoFrame({ scene, label, title, stage = '', caption = true, children }: { scene: Scene; label: string; title: string; stage?: string; caption?: boolean; children: ReactNode }) {
  return <figure className={`cs-scene ${scene.fade ? 'cs-loop-reset' : ''}`} ref={scene.ref as RefObject<HTMLElement>} aria-label={label}>
    <div className={`cs-stage texture-bg ${stage}`} key={scene.take}>{children}</div>
    <SceneTour scene={scene} title={title} caption={caption} />
  </figure>;
}

/** A scene's steps as whatever holds it shows them: the current step's caption, a segment per step that fills as it plays, and the
 *  play, pause or replay button (`null` under reduced motion). Scenes that run their own steps (not `useScene`) describe them the same
 *  way, so every tour looks and behaves alike. */
export type Tour = {
  title: string;
  /** The current step's caption, or none where the picture explains itself (it stays for screen readers). */
  caption?: string;
  steps: { caption: string; ms: number }[];
  current: number;
  /** Every segment shows filled. */
  complete: boolean;
  /** Changes whenever the current step starts over, so its segment refills from empty. */
  cut: string;
  running: boolean;
  button: 'play' | 'pause' | 'replay' | null;
  jump: (i: number) => void;
  press: () => void;
};

/** Where a scene's tour goes when something around it tells the story: a slide, say, that sets its own words beside the picture. Under
 *  a TourHost a scene draws no caption or controls of its own; it hands its tour up, and the host shows it in its own type, outside the
 *  picture. Without one, a scene shows its tour under its stage as before. The context is registered once per page, so a scene and the
 *  slide around it share it even where they reach this file through different installs. */
const hostKey = Symbol.for('@unknown-arts/kit/case-study/tour-host');
export const TourHost: Context<((tour: Tour | null) => void) | null> = ((globalThis as Record<symbol, unknown>)[hostKey] ??= createContext<((tour: Tour | null) => void) | null>(null)) as never;

/** A studio's Visuals frames each scene as a picture and draws its playback itself, by the same terms as a TourHost. It names the
 *  context it listens on, so the kit meets it without depending on it; elsewhere there is none. */
const frameKey = Symbol.for('design-studio/visual-playback');
const FrameHost: typeof TourHost = ((globalThis as Record<symbol, unknown>)[frameKey] ??= createContext<((tour: Tour | null) => void) | null>(null)) as never;

/** Hands `tour` to the host around it (a TourHost, else a visual's frame), if there is one, and says whether it did, so the caller
 *  draws nothing of its own. */
export function useHostedTour(tour: Tour): boolean {
  const frame = useContext(FrameHost);
  const host = useContext(TourHost) ?? frame;
  const latest = useRef(tour);
  latest.current = tour;
  useEffect(() => { host?.({ ...latest.current, jump: i => latest.current.jump(i), press: () => latest.current.press() }); },
    [host, tour.caption, tour.current, tour.complete, tour.cut, tour.running, tour.button, tour.steps.length]);
  useEffect(() => () => host?.(null), [host]);
  return !!host;
}

/** The segments (when there is more than one step) and the button. `still` draws them as a picture of progress with nothing to
 *  press, for a tour shown inside something that is itself a button. */
export function TourBar({ tour, still = false, play = true }: { tour: Tour; still?: boolean; /** Draw the button here; a host that places it elsewhere uses TourPlay. */ play?: boolean }) {
  const label = tourLabel(tour);
  const Segment = still ? 'span' : 'button';
  return <div className="cs-tour-controls">
    {tour.steps.length > 1 && <ol className="cs-beats" aria-hidden={still || undefined}>
      {tour.steps.map((s, i) => <li key={i}>
        <Segment {...(still ? {} : { type: 'button' as const, 'aria-label': `Step ${i + 1} of ${tour.steps.length}: ${s.caption}`, 'aria-current': i === tour.current ? 'step' as const : undefined, onClick: () => tour.jump(i) })}
          className={tour.complete || i < tour.current ? 'is-done' : i === tour.current ? 'is-current' : ''}>
          <i key={i === tour.current ? `on-${tour.cut}` : 'idle'} style={i === tour.current && !tour.complete ? { animationDuration: `${s.ms}ms`, animationPlayState: tour.running ? 'running' : 'paused' } : undefined} />
        </Segment>
      </li>)}
    </ol>}
    {!still && play && tour.button && <button type="button" className="cs-tour-play" aria-label={label} title={label} onClick={tour.press}>
      <TourPlayIcon tour={tour} />
    </button>}
  </div>;
}

const tourLabel = (tour: Tour) => tour.button === 'replay' ? `Replay ${tour.title}` : `${tour.button === 'pause' ? 'Pause' : 'Play'} ${tour.title}`;
function TourPlayIcon({ tour, size = 14 }: { tour: Tour; size?: number }) {
  return <HugeiconsIcon icon={tour.button === 'replay' ? ArrowReloadHorizontalIcon : tour.button === 'pause' ? PauseIcon : PlayIcon} size={size} strokeWidth={1.8} />;
}

/** The play, pause or replay button on its own, for a host that sets it apart from the segments; nothing under reduced motion. */
export function TourPlay({ tour, className, size }: { tour: Tour; className: string; size?: number }) {
  if (!tour.button) return null;
  const label = tourLabel(tour);
  return <button type="button" className={className} aria-label={label} title={label} onClick={tour.press}><TourPlayIcon tour={tour} size={size} /></button>;
}

/** The current step's caption, easing in as the step changes. */
export function TourCaption({ tour, className = 'cs-tour-caption' }: { tour: Tour; className?: string }) {
  return <figcaption className={className} aria-live={tour.running ? 'off' : 'polite'}>
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span key={tour.caption ?? ''} style={{ display: 'block' }} initial={{ opacity: 0, y: 4, filter: 'blur(2px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -4, filter: 'blur(2px)' }} transition={{ duration: .26, ease: EASE.arrival }}>{tour.caption}</motion.span>
    </AnimatePresence>
  </figcaption>;
}

/** A tour under its stage: the caption on the left, the segments and button on the right. Without a caption the controls sit alone at
 *  the right. Under a TourHost, nothing: the host shows it. */
export function TourUnder({ tour }: { tour: Tour }) {
  if (useHostedTour(tour)) return null;
  if (tour.caption === undefined) return <div className="cs-tour is-quiet">
    <figcaption className="sr-only">{tour.steps[tour.current]?.caption}</figcaption>
    <TourBar tour={tour} />
  </div>;
  return <div className="cs-tour">
    <TourCaption tour={tour} />
    <TourBar tour={tour} />
  </div>;
}

/** Under the stage: what the current chapter shows, and a segment per chapter that fills as it plays. Segments jump to their chapter;
 *  the button pauses or plays, and replays a finished scene that doesn't cycle. */
export function SceneTour({ scene, title, caption = true }: { scene: Scene; title: string; caption?: boolean }) {
  const finished = scene.done && !scene.reduced && !scene.cycle;
  return <TourUnder tour={{
    title, caption: caption ? scene.beats[scene.beat]?.caption : undefined,
    steps: scene.beats.map(b => ({ caption: b.caption, ms: b.duration })), current: scene.beat, complete: false, cut: `${scene.cut}-${scene.take}`,
    running: scene.playing && scene.visible && !scene.reduced,
    button: scene.reduced ? null : finished ? 'replay' : scene.playing ? 'pause' : 'play',
    jump: scene.jumpTo, press: finished ? scene.replay : scene.toggle,
  }} />;
}

export type View = { x: number; y: number; s: number };
export const HOME: View = { x: 0, y: 0, s: 1 };
const CameraScale = createContext<MotionValue<number> | null>(null);
const PageScroll = createContext<MotionValue<number> | null>(null);
/** How far a scrolling page has gone, for a bar that stays at the window's top: set it as the bar's `y`. */
export function usePageScroll() { const still = useMotionValue(0); return useContext(PageScroll) ?? still; }

/** A flick of a trackpad: off fast, then a long glide to a stop. */
const FLICK = cubicBezier(.22, .61, .2, 1), FLICK_S = .8, FLICK_PX = 380;

/** A camera over the screen: `view` puts source point (x, y) at the frame's top left at scale `s`, for a `width` × `height` frame.
 *  A move keeps the point under the frame's center travelling in a straight line while the scale changes geometrically, so a zoom
 *  reads as one gesture rather than a pan and a zoom fighting each other. Moves ease in and out and take longer the further they go.
 *  The first view it is given lands without a move, so a scene never opens on a jump. */
export function Camera({ view, width, height, children, cameraRef, style, reduced = false, page = 0 }: { view: View; width: number; height: number; children: ReactNode; cameraRef?: RefObject<HTMLDivElement | null>; style?: CSSProperties; reduced?: boolean; /** The page's full height, for a page that scrolls in its window rather than a camera that moves over it. */ page?: number }) {
  const s = useMotionValue(view.s);
  const cx = useMotionValue(view.x + width / 2 / view.s);
  const cy = useMotionValue(view.y + height / 2 / view.s);
  const thumb = useMotionValue(0);
  const top = useTransform(() => cy.get() - height / 2 / s.get());
  const thumbTop = useTransform(top, y => page ? y / page * height : 0);
  const transform = useTransform(() => {
    const k = s.get();
    return `scale(${k}) translate(${-(cx.get() - width / 2 / k)}px, ${-(cy.get() - height / 2 / k)}px)`;
  });
  const painted = useRef(false);
  useEffect(() => { const id = requestAnimationFrame(() => requestAnimationFrame(() => { painted.current = true; })); return () => cancelAnimationFrame(id); }, []);
  useEffect(() => {
    const to = { s: view.s, cx: view.x + width / 2 / view.s, cy: view.y + height / 2 / view.s };
    const from = { s: s.get(), cx: cx.get(), cy: cy.get() };
    const jump = () => { s.jump(to.s); cx.jump(to.cx); cy.jump(to.cy); };
    if (reduced || !painted.current) { jump(); return; }
    // Distance in on-screen pixels: the center's travel plus how much the zoom changes.
    const travel = Math.hypot(to.cx - from.cx, to.cy - from.cy) * Math.max(from.s, to.s) + Math.abs(Math.log(to.s / from.s)) * width;
    if (travel < 1) { jump(); return; }
    if (page) {
      // A page scrolls the way a hand moves it: in flicks, each quick to start and slow to stop, with its scrollbar showing.
      const flicks = Math.max(1, Math.round(travel / FLICK_PX));
      thumb.jump(1);
      const scroll = animate(0, flicks, { duration: flicks * FLICK_S, ease: 'linear', onUpdate: p => {
        const i = Math.min(flicks - 1, Math.floor(p));
        cy.set(from.cy + (to.cy - from.cy) * (i + FLICK(p - i)) / flicks);
      }, onComplete: () => { animate(thumb, 0, { delay: .5, duration: .3 }); } });
      return () => scroll.stop();
    }
    const controls = animate(0, 1, {
      duration: travelTime(travel, { min: .55 }), ease: EASE.travel,
      onUpdate: p => { s.set(from.s * Math.pow(to.s / from.s, p)); cx.set(from.cx + (to.cx - from.cx) * p); cy.set(from.cy + (to.cy - from.cy) * p); },
    });
    return () => controls.stop();
  }, [view.x, view.y, view.s, width, height, reduced]);
  return <PageScroll.Provider value={page ? top : null}><CameraScale.Provider value={s}>
    <motion.div ref={cameraRef} className="cs-camera" style={{ transform, ...style }}>{children}</motion.div>
    {page > height && <motion.i className="cs-scrollbar" aria-hidden="true" style={{ y: thumbTop, height: height * height / page, opacity: thumb }} />}
  </CameraScale.Provider></PageScroll.Provider>;
}

type Rect = { x: number; y: number; w: number; h: number };
/** Where the cursor should point (each `[data-target]`) and what the camera can frame (each `[data-frame]`) inside `ref`'s element, in
 *  that element's own pixels. Measured before paint on every step, then every frame while the step's layout settles (springs, screen
 *  changes), so nothing aims at where an element was. `height` is the page's height, the camera's bottom edge. */
export function useTargets(step: number, extra: unknown = null) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<{ points: Record<string, { x: number; y: number }>; rects: Record<string, Rect>; height: number }>({ points: {}, rects: {}, height: 0 });
  useLayoutEffect(() => {
    let last = '';
    const measure = () => {
      const root = ref.current;
      if (!root) return;
      const box = root.getBoundingClientRect();
      const scale = box.width / root.offsetWidth || 1;
      const points: Record<string, { x: number; y: number }> = {};
      root.querySelectorAll<HTMLElement>('[data-target]').forEach(el => {
        const r = el.getBoundingClientRect();
        // `data-aim` is how far in from the target's right edge to point, so the cursor sits past the label it clicks, not on it.
        const inset = el.dataset.aim ? r.width - Number(el.dataset.aim) * scale : Math.min(r.width * .5, 56);
        points[el.dataset.target!] = { x: Math.round((r.left - box.left + inset) / scale), y: Math.round((r.top - box.top + r.height * .6) / scale) };
      });
      const rects: Record<string, Rect> = {};
      root.querySelectorAll<HTMLElement>('[data-frame]').forEach(el => {
        const r = el.getBoundingClientRect();
        rects[el.dataset.frame!] = { x: Math.round((r.left - box.left) / scale), y: Math.round((r.top - box.top) / scale), w: Math.round(r.width / scale), h: Math.round(r.height / scale) };
      });
      const page = root.firstElementChild as HTMLElement | null;
      const next = { points, rects, height: page ? page.offsetHeight : root.offsetHeight };
      const key = JSON.stringify(next);
      if (key !== last) { last = key; setState(next); }
    };
    measure();
    const until = performance.now() + 1000;
    let id = requestAnimationFrame(function tick() { measure(); if (performance.now() < until) id = requestAnimationFrame(tick); });
    return () => cancelAnimationFrame(id);
  }, [step, extra]);
  return { ref, height: state.height, at: (key: string) => state.points[key] ?? null, rect: (key: string) => state.rects[key] ?? null };
}
export type Targets = ReturnType<typeof useTargets>;

/** The view that frames `r` whole in a `width` × `height` frame: scaled to fit with `pad` around it (or at `scale`), centered or
 *  aligned to the frame’s start, and kept inside the page on every edge so a zoom never shows past it. A `bottom` of 0 leaves
 *  the bottom open, for a page that is about to grow. */
export function frame(r: Rect | null, box: { width: number; height: number; bottom: number }, { scale, pad = 32, max = 1.6, x: ax = 'center', y: ay = 'center' }: { scale?: number; pad?: number; max?: number; x?: 'start' | 'center'; y?: 'start' | 'center' } = {}): View | null {
  if (!r) return null;
  const s = Math.max(1, scale ?? Math.min(max, box.width / (r.w + pad * 2), box.height / (r.h + pad * 2)));
  const vw = box.width / s, vh = box.height / s;
  const x = ax === 'start' ? r.x - pad : r.x + r.w / 2 - vw / 2;
  const y = ay === 'start' ? r.y - pad : r.y + r.h / 2 - vh / 2;
  const clamp = (v: number, hi: number) => Math.round(Math.min(Math.max(0, v), Math.max(0, hi)));
  return { x: clamp(x, box.width - vw), y: clamp(y, (box.bottom || Infinity) - vh), s };
}

/** Holds a shot: the view for `key` is fixed once it can be measured, so content opening or closing elsewhere on the page can't nudge
 *  the camera mid-shot. A new key (or none, the whole page) moves on. */
export function useShot(key: string | null, view: View | null): View {
  const held = useRef<{ key: string; view: View } | null>(null);
  if (key === null) { held.current = null; return HOME; }
  if (held.current?.key !== key) held.current = view ? { key, view } : null;
  return held.current?.view ?? HOME;
}

/** Where the pointer is on the screen: a page's point as the window shows it, or, once that's gone (the click opened another page),
 *  where it was left. A pointer drawn over the page, not in it, holds still while the page scrolls under it. */
export function useCursor(at: { x: number; y: number } | null, view: View) {
  const left = useRef<{ x: number; y: number } | null>(null);
  if (at) left.current = { x: (at.x - view.x) * view.s, y: (at.y - view.y) * view.s };
  return left.current;
}

/** The cursor's size and its press ring's, in stage pixels: large enough to follow at a glance, as in our films (src/modules/film). */
const CURSOR = 38, RING = 88, RING_S = .65;
/** The width a window shows a whole page at. A scene that shows less of one, larger, draws its pointer smaller to match, so the pointer
 *  is one size in every window. */
const FULL = 1120;
const PointerScale = createContext(1);

/** A pointer that moves like a hand: it glides in when it appears, travels in a gentle arc that bows upward (longer moves take a
 *  little longer and bow a little more), dips and leaves a ring when it presses, and keeps its on-screen size whatever the camera does.
 *  Give the step that brings it at least a second, so it lands and rests before the press, and the press .7s, so the ring is seen. */
export function Pointer({ at: aim, visible, pressing = false, reduced = false }: { at: { x: number; y: number } | null; visible: boolean; pressing?: boolean; reduced?: boolean }) {
  // A view that is still zooming measures a target a pixel or two off from frame to frame. The pointer keeps its course through that.
  const held = useRef(aim);
  if (!aim || !held.current || Math.hypot(aim.x - held.current.x, aim.y - held.current.y) > 3) held.current = aim;
  const at = held.current;
  const show = visible && !!at && !reduced;
  const camera = useContext(CameraScale);
  const unit = useMotionValue(1);
  const size = useContext(PointerScale);
  const counter = useTransform(camera ?? unit, k => size / k);
  const x = useMotionValue(at?.x ?? 0);
  const y = useMotionValue(at?.y ?? 0);
  const opacity = useMotionValue(0);
  const shown = useRef(false);
  const lands = useRef(0);
  useEffect(() => {
    if (!show) { if (shown.current) animate(opacity, 0, { duration: .2 }); shown.current = false; return; }
    const k = camera?.get() ?? 1;
    if (!shown.current) {
      // Enter from below and to the right of the target, far enough off that the movement is what's noticed.
      x.jump(at!.x + 96 * size / k); y.jump(at!.y + 112 * size / k);
      animate(opacity, 1, { duration: .25 });
      shown.current = true;
    }
    const from = { x: x.get(), y: y.get() }, to = at!;
    const dx = to.x - from.x, dy = to.y - from.y, distance = Math.hypot(dx, dy);
    if (distance < 1) { x.jump(to.x); y.jump(to.y); return; }
    // A quadratic curve through a control point pushed off the straight line, on the upper side, so the hand lifts as it travels.
    const bow = Math.min(distance * .12, 48 / k);
    let nx = -dy / distance, ny = dx / distance;
    if (ny > 0 || (ny === 0 && nx > 0)) { nx = -nx; ny = -ny; }
    const cx = from.x + dx / 2 + nx * bow, cy = from.y + dy / 2 + ny * bow;
    // Capped at the old spring's .75s, so a scene's press steps still land after the pointer does.
    const duration = travelTime(distance * k, { min: .35, max: .75, per: 1400 });
    lands.current = performance.now() + duration * 1000;
    const move = animate(0, 1, {
      duration, ease: EASE.travel,
      onUpdate: p => { const q = 1 - p; x.set(q * q * from.x + 2 * q * p * cx + p * p * to.x); y.set(q * q * from.y + 2 * q * p * cy + p * p * to.y); },
    });
    return () => move.stop();
  }, [show, at?.x, at?.y]);
  // The ring starts once the pointer has landed, stays where the press was, and finishes after it, whatever the pointer does next.
  const ring = useMotionValue(1);
  const ringScale = useTransform(ring, p => .3 + .7 * p), ringOpacity = useTransform(ring, p => 1 - p * p);
  const ringing = useRef(0);
  const [pressedAt, setPressedAt] = useState<{ x: number; y: number } | null>(null);
  useEffect(() => {
    if (!pressing || !show) return;
    const press = { x: at!.x, y: at!.y };
    window.clearTimeout(ringing.current);
    ringing.current = window.setTimeout(() => {
      setPressedAt(press);
      ring.jump(0);
      animate(ring, 1, { duration: RING_S, ease: 'easeOut' });
    }, Math.max(0, lands.current - performance.now()));
  }, [pressing, show]);
  useEffect(() => () => window.clearTimeout(ringing.current), []);
  return <>
  {pressedAt && <motion.div className="cs-press" aria-hidden="true" style={{ x: pressedAt.x, y: pressedAt.y }}>
    <motion.div style={{ scale: counter }}><motion.i style={{ width: RING, height: RING, margin: -RING / 2, scale: ringScale, opacity: ringOpacity }} /></motion.div>
  </motion.div>}
  <motion.div className="cs-cursor cs-pointer" aria-hidden="true" style={{ left: 0, top: 0, x, y, opacity }}>
    <motion.div style={{ scale: counter, transformOrigin: '0 0' }}>
      <motion.div initial={false} animate={{ scale: pressing ? .86 : 1 }} transition={{ type: 'spring', bounce: 0, duration: .22 }} style={{ transformOrigin: '0 0' }}>
        <HugeiconsIcon icon={Cursor01Icon} size={CURSOR} strokeWidth={1.6} />
      </motion.div>
    </motion.div>
  </motion.div>
  </>;
}

/** Content that opens to its natural height (and closes) on a spring, instead of popping in. */
export function Expand({ open, children, className, style }: { open: boolean; children: ReactNode; className?: string; style?: CSSProperties }) {
  // The content stays mounted and is measured continuously, so the height animates to what the content really is, even if it settles
  // taller mid-slide (a height of 'auto' is measured once at the start, so the slide fell short and the last stretch snapped into place).
  // Until the first measurement, it simply sits open or closed, so nothing slides in on load.
  const inner = useRef<HTMLDivElement>(null);
  const [h, setH] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = inner.current;
    if (!el) return;
    const measure = () => setH(el.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return <motion.div initial={false} aria-hidden={!open || undefined} inert={!open || undefined}
    animate={{ height: h === null ? (open ? 'auto' : 0) : open ? h : 0, opacity: open ? 1 : 0 }}
    transition={h === null ? { duration: 0 } : { height: { type: 'spring', bounce: 0, duration: .6 }, opacity: { duration: .28, delay: open ? .06 : 0 } }}
    style={{ overflow: 'hidden', ...style }}>
    {/* flow-root keeps the children's margins inside the measured box. */}
    <div ref={inner} className={className} style={className ? undefined : { display: 'flow-root' }}>{children}</div>
  </motion.div>;
}

/** A number that counts up to `to` once `run` turns true, easing out like the rest of the motion; reduced motion shows the value. */
export function CountUp({ to, run, duration = 1.1, delay = 0, format = (n: number) => String(Math.round(n)), reduced = false }: { to: number; run: boolean; duration?: number; /** Seconds before it starts, for one of a set. */ delay?: number; format?: (n: number) => string; reduced?: boolean }) {
  const [value, setValue] = useState(reduced ? to : 0);
  useEffect(() => {
    if (reduced) { setValue(to); return; }
    if (!run) { setValue(0); return; }
    const controls = animate(0, to, { duration, delay, ease: EASE.arrival, onUpdate: setValue });
    return () => controls.stop();
  }, [run, to, duration, delay, reduced]);
  return <span style={{ fontVariantNumeric: 'tabular-nums' }}>{format(value)}</span>;
}

/** One screen at a time, keyed by `id`: going to the next screen fades the old one out and brings the new one up, like a page load
 *  that has already happened. */
export function Screens({ id, children, load = false }: { id: string; children: ReactNode; /** Another page in a browser: it's there, with no entrance. */ load?: boolean }) {
  if (load) return <Fragment key={id}>{children}</Fragment>;
  // popLayout lifts the outgoing screen out of the flow, so the two crossfade over each other and the card is never empty.
  return <AnimatePresence mode="popLayout" initial={false}>
    <motion.div key={id} initial={{ opacity: 0, y: 8, filter: 'blur(3px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, filter: 'blur(2px)', transition: { duration: .3, ease: EASE.travel } }}
      transition={{ duration: .45, ease: EASE.arrival }} style={{ background: 'var(--cs-card)' }}>{children}</motion.div>
  </AnimatePresence>;
}

/** Text typed out a character at a time once `run` is true, at a person's pace; reduced motion shows it whole. */
export function Typing({ text, run, every = 55, reduced = false }: { text: string; run: boolean; every?: number; reduced?: boolean }) {
  const [shown, setShown] = useState(reduced ? text.length : 0);
  useEffect(() => {
    if (reduced) { setShown(text.length); return; }
    if (!run) { setShown(0); return; }
    let i = 0;
    const timer = window.setInterval(() => { i += 1; setShown(i); if (i >= text.length) window.clearInterval(timer); }, every);
    return () => window.clearInterval(timer);
  }, [run, text, every, reduced]);
  return <>{text.slice(0, shown)}</>;
}

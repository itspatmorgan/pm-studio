import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ACTS, PARTS, SECTION } from '../_data/board';
import mix from '../hosted-media/stems/mix.m4a';
import css from './board.module.css';

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
const PANELS = ACTS.flatMap(act => act.panels.map((panel, i) => ({ panel, section: act.from + i })));
const count = (plays: string) => [...plays].filter(c => c === '1').length;

/** The whole song as a storyboard: one panel for every four bars, which you can play through or jump around in. */
export function Storyboard() {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [at, setAt] = useState(0);
  const [started, setStarted] = useState(false);
  const now = Math.min(PANELS.length - 1, Math.floor(at / SECTION));

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    const tick = () => {
      setAt(audio.current?.currentTime ?? 0);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  // While it plays, the page follows the song.
  useEffect(() => {
    if (!playing) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(`panel-${now}`)?.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
  }, [now, playing]);

  const go = (seconds: number) => {
    const el = audio.current;
    if (!el) return;
    el.currentTime = seconds;
    setAt(seconds);
    setStarted(true);
    if (el.paused) void el.play();
  };
  const toggle = () => {
    const el = audio.current;
    if (!el) return;
    setStarted(true);
    if (el.paused) void el.play();
    else el.pause();
  };

  return (
    <main className={css.page}>
      <div className={css.sheet}>
        <p className={css.kicker}>Ocean of Memories · storyboard for an immersive music video</p>
        <h1 className={css.title}>It all comes back to you</h1>

        <div className={css.pitch}>
          <section>
            <p className={css.label}>The room</p>
            <h2>A gallery wall</h2>
            <p>A white wall, a wall-mounted record player, a shelf of records: one for each song. Put this one on and its film is projected on the wall beside the player. The panels below are that projection.</p>
          </section>
          <section>
            <p className={css.label}>The story</p>
            <h2>One couple, remembered</h2>
            <p>A love story told backwards from “but now we’re here”: one man and one woman from a single 1950 film, so you come to know her face. The words are shown, never sung.</p>
          </section>
          <section>
            <p className={css.label}>The motion</p>
            <h2>Verses search, choruses flood</h2>
            <p>In the verses the room is dark, the film is a small frame on the wall and you carry the only light. When the chorus hits, it opens to the whole wall and comes to you on its own.</p>
          </section>
          <section>
            <p className={css.label}>What you do</p>
            <h2>One gesture, three meanings</h2>
            <p>Moving your finger looks for her in the verses, pulls her closer in the choruses, and in the bridge tries to leave. Wherever you go, she is in the glass.</p>
          </section>
        </div>

        <div className={css.shape} aria-label="How much of the band plays in each four bars">
          {PANELS.map(({ panel, section }) => (
            <button
              key={section}
              type="button"
              className={css.bar}
              style={{ height: `${(count(panel.plays) / PARTS.length) * 100}%` }}
              aria-current={started && section === now}
              aria-label={`Go to ${clock(section * SECTION)}`}
              onClick={() => go(section * SECTION)}
            />
          ))}
        </div>

        {ACTS.map(act => (
          <section key={act.from} className={css.act}>
            <header className={css.actHead}>
              <span className={css.label}>{clock(act.from * SECTION)}</span>
              <h2>{act.name}</h2>
              <em>{act.feel}</em>
            </header>
            <div className={css.panels}>
              {act.panels.map((panel, i) => {
                const section = act.from + i;
                return (
                  <figure key={section} id={`panel-${section}`} className={`${css.panel} ${started && section === now ? css.now : ''}`}>
                    <button type="button" className={css.screen} aria-label={`Play from ${clock(section * SECTION)}`} onClick={() => go(section * SECTION)}>
                      <span className={`${css.film} ${panel.frames.length ? '' : css.missing}`} style={{ '--fills': panel.fills } as CSSProperties}>
                        {panel.frames.length ? panel.frames.map(src => <img key={src} src={src} alt="" loading="lazy" />) : 'Footage to find'}
                      </span>
                    </button>
                    <div className={css.meta}>
                      <span className={css.label}>
                        {clock(section * SECTION)} · bars {section * 4 + 1} to {section * 4 + 4}
                      </span>
                      <span className={css.parts} role="img" aria-label={`Playing: ${PARTS.filter((_, p) => panel.plays[p] === '1').join(', ')}`}>
                        {PARTS.map((part, p) => (
                          <span key={part} title={part} className={`${css.part} ${panel.plays[p] === '1' ? css.on : ''}`} />
                        ))}
                      </span>
                    </div>
                    {panel.words.length > 0 && (
                      <p className={css.words}>
                        {panel.words.map(line => (
                          <span key={line}>{line}</span>
                        ))}
                      </p>
                    )}
                    <p>{panel.sees}</p>
                    {panel.does && <p className={css.does}>{panel.does}</p>}
                    {panel.needs && <p className={css.needs}>Still to find: {panel.needs}</p>}
                  </figure>
                );
              })}
            </div>
          </section>
        ))}

        <p className={css.foot}>
          Each panel is four bars. The dots show which parts play there (piano, high piano, guitar, sampled guitar, percussion, bass, strings), measured from the stems. Where the words fall is a reading of the music, since nothing is sung. The frames are stills from public-domain films, listed in Sources; double exposures were made by laying two stills together.
        </p>
      </div>

      <div className={css.player}>
        <button type="button" className={css.play} onClick={toggle}>
          {playing ? 'Pause' : 'Play the song'}
        </button>
        <input type="range" min={0} max={PANELS.length * SECTION} step={0.1} value={at} aria-label="Where in the song" onChange={e => go(Number(e.target.value))} />
        <span className={`${css.label} ${css.where}`}>{clock(at)}</span>
      </div>
      <audio ref={audio} src={mix} preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
    </main>
  );
}

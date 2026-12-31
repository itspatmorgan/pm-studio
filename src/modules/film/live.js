// Plays an edit as it's set, in its own page (node/live.ts serves it). Each change is laid out again and the same moment drawn, with
// the footage it has already opened, so it shows as fast as it's made. `window.live` is what VideoStage hands to the video's page.
(() => {
  const loaded = new Map();
  const ran = new Set();
  const listeners = new Set();
  const sound = new Audio();
  let state = { ready: false, at: 0, length: 0, playing: false, hearing: false, dials: undefined, saved: undefined, clips: [], problem: undefined };
  let film;
  let heard = '';
  let resting;
  let stage;
  let began = 0;
  // What to do next. Only the latest of each matters: what's been overtaken is never drawn.
  let asked;
  let moment = null;
  let changed = false;
  let working = false;

  const tell = change => {
    state = { ...state, ...change };
    for (const listener of listeners) listener();
  };

  async function lay() {
    const answer = await fetch('cut.json', asked ? { method: 'POST', body: JSON.stringify(asked) } : undefined);
    const cut = await answer.json();
    if (!answer.ok) return tell({ problem: cut.error });
    const page = new DOMParser().parseFromString(cut.html, 'text/html');
    for (const script of page.querySelectorAll('script[src]')) {
      const src = script.getAttribute('src');
      if (ran.has(src)) continue;
      await new Promise((done, failed) => document.head.append(Object.assign(document.createElement('script'), { src, onload: done, onerror: () => failed(new Error(`${src} isn’t there.`)) })));
      ran.add(src);
    }
    const before = stage && [...stage.querySelectorAll('canvas')];
    const olds = document.querySelectorAll('[data-edit]');
    // Its stylesheets are in before the old ones go, so it's never seen without them.
    await Promise.all([...page.head.querySelectorAll('style, link[rel="stylesheet"]')].map(style => {
      style.dataset.edit = '';
      const own = document.importNode(style, true);
      const arrived = own.matches('link') && new Promise(done => Object.assign(own, { onload: done, onerror: done }));
      document.head.append(own);
      return arrived;
    }));
    for (const old of olds) old.remove();
    const theme = page.documentElement.dataset.theme;
    if (theme) document.documentElement.dataset.theme = theme;
    stage = document.createElement('div');
    stage.dataset.edit = '';
    stage.style.transformOrigin = '0 0';
    for (const each of page.body.children) if (each.tagName !== 'SCRIPT') stage.append(document.importNode(each, true));
    document.body.append(stage);
    fit();
    window.__timelines = {};
    window.gsap?.globalTimeline.clear();
    try {
      for (const script of page.querySelectorAll('script:not([src])')) new Function(script.textContent)();
    } catch (error) {
      return tell({ problem: `The edit’s script stopped: ${error.message}` });
    }
    const root = stage.querySelector('[data-composition-id]');
    // As many pixels as it's shown at, and never more than the video has.
    const scale = Math.min(1, (innerWidth * devicePixelRatio) / Number(root.dataset.width));
    film = compositor({ scale, shots: cut.shots, loaded });
    const at = Math.min(state.at, cut.length - 0.001);
    film.move(at);
    // What was showing stays until the new one is drawn.
    [...stage.querySelectorAll('canvas')].forEach((canvas, i) => before?.[i]?.width && canvas.getContext('2d').drawImage(before[i], 0, 0, canvas.width, canvas.height));
    moment ??= at;
    heard = cut.sound ? new URL(cut.sound, location.href).href : '';
    hearLater();
    tell({ dials: cut.dials, saved: cut.saved, clips: cut.clips, length: cut.length, at, problem: undefined });
  }

  async function work() {
    if (working) return;
    working = true;
    try {
      while (changed || moment !== null) {
        if (changed) {
          changed = false;
          await lay();
        } else {
          const at = moment;
          moment = null;
          if (film) await film.show(at);
          if (film && !state.ready) tell({ ready: true });
        }
      }
    } catch (error) {
      moment = null;
      tell({ problem: error.message, playing: false });
      sound.pause();
    } finally {
      working = false;
    }
    if (changed) void work();
  }
  const show = at => {
    moment = at;
    void work();
  };
  const again = () => {
    changed = true;
    void work();
  };

  const fit = () => {
    const root = stage?.querySelector('[data-composition-id]');
    if (root) stage.style.transform = `scale(${innerWidth / Number(root.dataset.width)})`;
  };

  // Mixing takes a moment, so it's asked for once what's being dragged has come to rest, and only if someone's listening.
  const hearLater = () => {
    if (sound.src === heard || (!heard && !sound.getAttribute('src'))) return;
    sound.pause();
    clearTimeout(resting);
    if (state.hearing) resting = setTimeout(load, 200);
  };
  const load = () => {
    if (heard) sound.src = heard;
    else sound.removeAttribute('src');
    keepSound(true);
  };

  const keepSound = from => {
    if (!state.hearing || !state.playing || !sound.getAttribute('src') || sound.src !== heard) return sound.pause();
    if (from || Math.abs(sound.currentTime - state.at) > 0.15) sound.currentTime = state.at;
    // Refused until someone has pressed something on the page.
    if (sound.paused) sound.play().catch(error => error.name === 'NotAllowedError' && tell({ hearing: false }));
  };
  const tick = now => {
    if (!state.playing) return;
    let at = (now - began) / 1000;
    if (at >= state.length) {
      began = now;
      at = 0;
    }
    tell({ at: Math.max(0, at) });
    show(state.at);
    keepSound(at === 0);
    requestAnimationFrame(tick);
  };

  window.live = {
    state: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    play() {
      if (state.playing || !film) return;
      began = performance.now() - state.at * 1000;
      tell({ playing: true });
      keepSound(true);
      requestAnimationFrame(tick);
    },
    pause() {
      tell({ playing: false });
      sound.pause();
    },
    seek(at) {
      const to = Math.min(Math.max(0, at), Math.max(0, state.length - 0.001));
      began = performance.now() - to * 1000;
      tell({ at: to });
      show(to);
      keepSound(true);
    },
    hear(hearing) {
      tell({ hearing });
      if (hearing && sound.src !== heard) load();
      else keepSound(true);
    },
    /** Shows it set another way, or with nothing, as its files have it. */
    set(dials) {
      asked = dials;
      if (dials) tell({ dials });
      again();
    },
    at: src => new URL(src, location.href).href,
    /** Keeps it set this way, in the edit's dials.json. */
    async save(dials) {
      const answer = await fetch('dials.json', { method: 'POST', body: JSON.stringify(dials) });
      if (!answer.ok) throw new Error('How it’s set wasn’t saved.');
    },
  };

  new EventSource('changes').onmessage = again;
  addEventListener('resize', () => (fit(), again()));
  again();
})();

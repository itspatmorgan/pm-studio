// How one shot becomes the next, and how a request is typed, for every video's edit. `make.ts` copies this beside the edit, which
// runs it as `film(timeline)`.
//
// Shots are cut straight unless one says how it enters. A shot with `data-enter` starts before the one it follows has ended, and
// the time they share is how long the change takes:
//
//   dissolve   The same place, later.
//   grow       Into something: it starts over `data-box`, a part of the shot before, and opens out to fill the video. Where that
//              part is already bigger than it ends up, the video draws back from it.
//   into       Back out to where something belongs: the shot before shrinks onto `data-box`, a part of this one.
//   push       The next of several alike, side by side.
//
// Boxes are "x y width height" in the video's pixels. `data-focus` is the part of the moving shot that lands on the box, such as the
// same sign in both, and is the whole shot unless it's set.
window.film = function film(tl) {
  const root = document.querySelector('[data-composition-id]');
  const W = Number(root.dataset.width);
  const H = Number(root.dataset.height);
  const boxOf = text => {
    const [x, y, w, h] = text.trim().split(/\s+/).map(Number);
    return { x, y, w, h };
  };
  /** Where a shot sits for its `focus` to lie on the box. */
  const over = e => {
    const box = boxOf(e.dataset.box);
    const focus = e.dataset.focus ? boxOf(e.dataset.focus) : { x: 0, y: 0, w: W, h: H };
    const scale = box.w / focus.w;
    return { x: box.x - focus.x * scale, y: box.y + box.h / 2 - (focus.y + focus.h / 2) * scale, scale };
  };
  const whole = { x: 0, y: 0, scale: 1 };
  /** Only the focus of a shot while it's small, so what's around it doesn't float along with it. */
  const only = e => {
    const { x, y, w, h } = e.dataset.focus ? boxOf(e.dataset.focus) : { x: 0, y: 0, w: W, h: H };
    return { clipPath: `inset(${y}px ${W - x - w}px ${H - y - h}px ${x}px)` };
  };
  const all = { clipPath: 'inset(0px 0px 0px 0px)' };

  const shots = [...document.querySelectorAll('.shot')].sort((a, b) => a.dataset.start - b.dataset.start);
  for (const [i, shot] of shots.entries()) {
    shot.style.zIndex = i + 1;
    const how = shot.dataset.enter;
    if (!how) continue;
    const before = shots[i - 1];
    const at = Number(shot.dataset.start);
    const time = Number(before.dataset.start) + Number(before.dataset.duration) - at;
    if (!(time > 0)) throw new Error(`${shot.id} has to start before ${before.id} ends, so there is time to ${how}.`);
    const ease = 'power3.inOut';
    if (how === 'dissolve') tl.fromTo(shot, { opacity: 0 }, { opacity: 1, duration: time, ease: 'sine.inOut' }, at);
    else if (how === 'grow') {
      const from = over(shot);
      // Something already bigger than it will be covers the video, and draws back.
      const back = from.scale > 1;
      if (back) {
        from.x = Math.min(0, Math.max(W - W * from.scale, from.x));
        from.y = Math.min(0, Math.max(H - H * from.scale, from.y));
      } else tl.fromTo(shot, only(shot), { ...all, duration: time, ease }, at);
      tl.fromTo(shot, { ...from, transformOrigin: '0 0' }, { ...whole, duration: time, ease }, at);
      tl.fromTo(shot, { opacity: 0 }, { opacity: 1, duration: time * 0.3, ease: 'sine.inOut' }, at);
    } else if (how === 'into') {
      before.style.zIndex = i + 2;
      shot.style.zIndex = i;
      tl.fromTo(before, { ...whole, transformOrigin: '0 0' }, { ...over(shot), duration: time, ease, immediateRender: false }, at);
      tl.fromTo(before, all, { ...only(shot), duration: time, ease, immediateRender: false }, at);
      tl.fromTo(before, { opacity: 1 }, { opacity: 0, duration: time * 0.4, ease: 'sine.inOut', immediateRender: false }, at + time * 0.6);
    } else if (how === 'push') {
      tl.fromTo(shot, { x: W }, { x: 0, duration: time, ease }, at);
      tl.fromTo(before, { x: 0 }, { x: -W, duration: time, ease, immediateRender: false }, at);
    } else throw new Error(`${shot.id} enters by “${how}”. It can dissolve, grow, into or push.`);
  }

  // What someone asks for, typed and then sent. `data-say="done"` is their yes to what came back, with a tick in place of the arrow.
  for (const say of document.querySelectorAll('[data-say]')) {
    const at = Number(say.dataset.start);
    const words = say.querySelector('p');
    const letters = w => `<span style="white-space:nowrap">${[...w].map(c => `<u style="text-decoration:none">${c}</u>`).join('')}</span>`;
    words.innerHTML = words.innerHTML
      .split('<br>')
      .map(line => line.trim().split(/\s+/).map(letters).join(' '))
      .join('<br>');
    const key = document.createElement('b');
    key.innerHTML = `<svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2.6"><path d="${say.dataset.say === 'done' ? 'M4 14l6 6L22 6' : 'M13 23V4M5 12l8-8 8 8'}" /></svg>`;
    say.append(key);
    say.style.zIndex = shots.length + 10;
    tl.fromTo(say, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }, at);
    tl.fromTo(words.querySelectorAll('u'), { opacity: 0 }, { opacity: 1, duration: 0.01, stagger: 0.028 }, at + 0.25);
    tl.fromTo(key, { scale: 1 }, { scale: 0.84, duration: 0.1, yoyo: true, repeat: 1 }, at + Number(say.dataset.duration) - 0.3);
  }
  return tl;
};

// Draws a video's edit, a frame at a time, in the edit's own page (node/compose.ts runs it). Every shot is a canvas: footage is decoded
// straight from what was filmed, and drawn once with its camera, its pointer and the shot's own view of it. Most frames of a video are
// one shot and nothing else, and those are read back as they are. Only a frame with something over it, or on its way to the
// next shot, needs a picture of the page.
// `loaded` holds the footage and pictures it has opened, for the next compositor of the same video (live.js).
window.compositor = ({ scale, shots: sources, loaded = new Map() }) => {
  const root = document.querySelector('[data-composition-id]');
  const W = Number(root.dataset.width);
  const H = Number(root.dataset.height);
  const [w, h] = [Math.round(W * scale), Math.round(H * scale)];
  const once = (key, load) => loaded.get(key) ?? (loaded.set(key, load()), loaded.get(key));
  const picture = url =>
    once(url, async () => {
      const image = new Image();
      image.src = url;
      await image.decode().catch(() => {
        throw new Error(`No picture at ${url}.`);
      });
      return image;
    });
  const pictureOf = markup => picture(`data:image/svg+xml,${encodeURIComponent(markup)}`);
  // Drawn at four times its size, so it's sharp however close a shot goes.
  const HAND = [54, 61, 24];
  const pointer = pictureOf(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${(HAND[0] + HAND[2] * 2) * 4}" height="${(HAND[1] + HAND[2] * 2) * 4}" viewBox="${-HAND[2]} ${-HAND[2]} ${HAND[0] + HAND[2] * 2} ${HAND[1] + HAND[2] * 2}"><g style="filter:drop-shadow(0 3px 5px rgb(0 0 0/.3))"><path transform="scale(3.6)" d="M1 1v12.2l3.3-3 2.1 4.9 2.3-1-2.1-4.8h4.5z" fill="#111" stroke="#fff" stroke-width="1.1" stroke-linejoin="round"/></g></svg>`,
  );
  const finger = pictureOf(
    '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="-40 -40 80 80"><g style="filter:drop-shadow(0 2px 5px rgb(0 0 0/.3))"><circle r="22" fill="rgb(255 255 255/.45)" stroke="rgb(255 255 255/.9)" stroke-width="1.5"/></g></svg>',
  );

  const clips = [...document.querySelectorAll('.clip')].map(e => ({ e, at: Number(e.dataset.start), until: Number(e.dataset.start) + Number(e.dataset.duration), ctx: undefined }));
  for (const clip of clips) {
    if (!(clip.e instanceof HTMLCanvasElement)) continue;
    Object.assign(clip.e, { width: w, height: h });
    clip.ctx = clip.e.getContext('2d');
    clip.ctx.imageSmoothingQuality = 'high';
  }
  // Anything an edit draws outside its shots is in every frame, so none can be read back from a shot alone.
  const extras = [...root.querySelectorAll('*')].some(e => !e.closest('.clip, script, style, audio') && !e.querySelector('.clip') && e.getClientRects().length);

  /** What a shot shows of its picture: `data-view` is a part of the video, "x y width", and `data-view-to` is where it ends up. It moves the
   *  whole time, or only between the two seconds of `data-view-over`. */
  const viewOf = (e, since, length) => {
    const read = text => text.trim().split(/\s+/).map(Number);
    if (!e.dataset.view && !e.dataset.viewTo) return [0, 0, W];
    const a = read(e.dataset.view ?? `0 0 ${W}`);
    if (!e.dataset.viewTo) return a;
    const b = read(e.dataset.viewTo);
    const [begins, ends] = e.dataset.viewOver ? read(e.dataset.viewOver).map(s => Math.min(s, length)) : [0, length];
    const along = Math.min(1, Math.max(0, (since - begins) / (ends - begins)));
    const p = e.dataset.viewEase === 'none' ? along : 0.5 - Math.cos(Math.PI * along) / 2;
    // Zooming by the same proportion each moment is what looks steady, and holds one point still all the way.
    const wide = a[2] * (b[2] / a[2]) ** p;
    const q = Math.abs(a[2] - b[2]) < 0.01 ? p : (wide - a[2]) / (b[2] - a[2]);
    return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, wide];
  };

  const draw = async ({ e, at, until, ctx }, t) => {
    const [x, y, wide] = viewOf(e, t - at, until - at);
    const m = (W / wide) * scale;
    const source = e.dataset.shot && sources[e.dataset.shot];
    // Only once there's something to draw, so what was there stays until then for someone watching live.
    const clear = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = e.dataset.ground ?? '#000';
      ctx.fillRect(0, 0, w, h);
      ctx.setTransform(m, 0, 0, m, -x * m, -y * m);
    };
    if (e.dataset.picture) {
      const image = await picture(e.dataset.picture);
      clear();
      const [iw, ih] = [image.naturalWidth, image.naturalHeight];
      const k = (e.dataset.fit === 'contain' ? Math.min : Math.max)(W / iw, H / ih) * Number(e.dataset.size ?? 1);
      ctx.drawImage(image, (W - iw * k) / 2, (H - ih * k) / 2, iw * k, ih * k);
      return;
    }
    if (!source) return clear();
    const { drawing, image } = source.still
      ? { drawing: source.drawing, image: await picture(source.still) }
      : await (async () => {
          const take = await once(`${source.take} ${e.dataset.shot % 2}`, () => footage(source.take));
          const n = Math.min(take.drawings.length - 1, Math.max(0, Math.floor((source.from + t - at) * take.fps + 0.001)));
          return { drawing: take.drawings[n], image: await take.frame(n) };
        })();
    const [left, top, k, vw, vh, px, py, size, seen, [rx, ry, rsize, rseen], touch] = drawing;
    clear();
    ctx.drawImage(image, left, top, vw * k, vh * k);
    // The pointer and its ring stay their own size however close the shot is.
    const own = (cx, cy, s) => ctx.setTransform(scale * s, 0, 0, scale * s, (cx - x) * m, (cy - y) * m);
    if (rseen > 0) {
      own(rx, ry, rsize);
      ctx.globalAlpha = rseen;
      ctx.beginPath();
      ctx.arc(0, 0, 60, 0, Math.PI * 2);
      ctx.fillStyle = 'rgb(255 255 255/.38)';
      ctx.fill();
      for (const [width, color] of [[8, 'rgb(0 0 0/.45)'], [4, '#fff']]) {
        ctx.lineWidth = width;
        ctx.strokeStyle = color;
        ctx.stroke();
      }
    }
    if (seen > 0.004) {
      own(px, py, size);
      ctx.globalAlpha = seen;
      if (touch) ctx.drawImage(await finger, -40, -40, 80, 80);
      else ctx.drawImage(await pointer, -HAND[2], -HAND[2], HAND[0] + HAND[2] * 2, HAND[1] + HAND[2] * 2);
    }
    ctx.globalAlpha = 1;
  };

  const onAt = t => clips.filter(c => t >= c.at - 1e-6 && t < c.until - 1e-6);
  /** Moves the edit to a time, without drawing its shots. */
  const move = t => {
    for (const { e } of clips) e.style.visibility = 'hidden';
    for (const { e } of onAt(t)) e.style.visibility = 'visible';
    for (const line of Object.values(window.__timelines)) line.seek(t);
  };

  /** Moves the edit to a time and draws it. Answers with the canvas that is the whole frame, when one is. */
  const show = async t => {
    const on = onAt(t);
    for (const clip of on) if (clip.ctx) await draw(clip, t);
    // Only once they're drawn: footage opened for the first time takes a moment, and what was showing stays until then.
    move(t);
    if (extras || on.length !== 1 || !on[0].ctx) return null;
    const { opacity, transform, clipPath, filter } = getComputedStyle(on[0].e);
    const still = opacity === '1' && filter === 'none' && ['none', 'matrix(1, 0, 0, 1, 0, 0)'].includes(transform) && (clipPath === 'none' || /^inset\((0(px|%) ?)+\)$/.test(clipPath));
    return still ? on[0].e : null;
  };

  /** Sends every frame, numbered. The next are drawn while the last few are on their way. */
  const film = async (frames, fps) => {
    const scratch = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d', { willReadFrequently: true });
    const sending = [];
    let pages = 0;
    for (let n = 0; n < frames; n++) {
      const canvas = await show(n / fps);
      let pixels;
      if (canvas) pixels = canvas.getContext('2d').getImageData(0, 0, w, h).data;
      else {
        pages++;
        scratch.drawImage(await picture1(`data:image/png;base64,${await window.__picture()}`), 0, 0, w, h);
        pixels = scratch.getImageData(0, 0, w, h).data;
      }
      if (sending.length === 3) await sending.shift();
      // As a blob: a plain array is copied into the browser's record of what was sent, which takes longer than all the rest.
      const sent = fetch(`/frame/${n}`, { method: 'POST', body: new Blob([pixels]) }).then(r => {
        if (!r.ok) throw new Error('A frame wasn’t taken.');
      });
      sent.catch(() => {});
      sending.push(sent);
    }
    await Promise.all(sending);
    return pages;
  };
  const picture1 = async url => createImageBitmap(await (await fetch(url)).blob());

  /** What was filmed, as the pieces a decoder takes. */
  async function read(name) {
    const about = await (await fetch(`take/${name}.json`)).json();
    const bytes = new Uint8Array(await (await fetch(`take/${name}.h264`)).arrayBuffer());
    const chunks = [];
    let codec;
    // A frame starts at its delimiter (type 9), which ffmpeg writes before each.
    let start = -1;
    let key = false;
    const close = end => start >= 0 && chunks.push({ key, data: bytes.subarray(start, end) });
    for (let i = 0; i + 3 < bytes.length; i++) {
      if (bytes[i + 2] > 1) { i += 2; continue; }
      if (bytes[i] || bytes[i + 1] || bytes[i + 2] !== 1) continue;
      const type = bytes[i + 3] & 31;
      if (type === 9) {
        const from = i > 0 && !bytes[i - 1] ? i - 1 : i;
        close(from);
        start = from;
        key = false;
      } else if (type === 5) key = true;
      else if (type === 7) codec ??= `avc1.${[...bytes.subarray(i + 4, i + 7)].map(b => b.toString(16).padStart(2, '0')).join('')}`;
      i += 3;
    }
    close(bytes.length);
    if (chunks.length !== about.drawings.length) throw new Error(`${name}'s footage has ${chunks.length} frames, and its track ${about.drawings.length}. Film it again.`);
    return { about, chunks, codec };
  }

  /** Footage, decoded in order. A shot that starts elsewhere goes on from the whole frame before it. Two shots of one take can be on screen
   *  at once, as one becomes the next, so neighbors each have their own. */
  async function footage(name) {
    const { about, chunks, codec } = await once(name, () => read(name));
    const ready = new Map();
    let fed = 0;
    let last = 0;
    let ended = false;
    let failed;
    let wake = () => {};
    const decoder = new VideoDecoder({
      output(frame) {
        ready.set(frame.timestamp, frame);
        wake();
      },
      error(e) {
        failed = e;
        wake();
      },
    });
    // Read as the numbers that were filmed: Chrome would otherwise take video's own brightness curve into account, and shift them.
    const configure = () => decoder.configure({ codec, optimizeForLatency: true, colorSpace: { primaries: 'bt709', transfer: 'iec61966-2-1', matrix: 'bt709', fullRange: false } });
    configure();
    const drop = keep => {
      for (const [n, frame] of ready) if (!keep(n)) (frame.close(), ready.delete(n));
    };
    return {
      ...about,
      async frame(n) {
        // One that's been handed over but isn't back yet is on its way: only one before the last asked for is gone.
        const gone = n < last && !ready.has(n);
        last = n;
        if (gone || n > fed + 40) {
          let from = n;
          while (!chunks[from].key) from--;
          if (gone || from > fed) {
            decoder.reset();
            configure();
            drop(() => false);
            fed = from;
            ended = false;
          }
        }
        drop(k => k >= n);
        while (!ready.has(n)) {
          if (failed) throw new Error(`${name}'s footage couldn't be read: ${failed.message}`);
          drop(k => k >= n);
          while (fed < chunks.length && decoder.decodeQueueSize < 4 && ready.size < 6) {
            decoder.decode(new EncodedVideoChunk({ type: chunks[fed].key ? 'key' : 'delta', timestamp: fed, data: chunks[fed].data }));
            fed++;
          }
          if (fed === chunks.length && !ended) {
            ended = true;
            decoder.flush().catch(() => {});
          }
          if (!ready.has(n)) await new Promise(r => { wake = r; decoder.ondequeue = r; });
        }
        return ready.get(n);
      },
    };
  }
  return { move, show, film };
};

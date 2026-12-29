// One page to read and watch a set of films on, as the thread it will be on X: each film under its words (words.md, in the film's own
// folder of the set), posted by whoever posted-by.json says. The words are edited on the page and saved to their own files, so it's served from this computer
// for as long as the command runs, and needs no studio.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { escapeHtml, LIMIT, LINK, linkShown, postHtml, postLength } from '../post.ts';
import { summaryOf } from '../timeline.ts';
import type { Edit } from './edits.ts';
import { readEdit } from './scripts.ts';
import { workOf } from './workspace.ts';

type By = { name: string; handle?: string; picture?: string };

const icon = (drawing: string) => `<svg viewBox="0 0 24 24" aria-hidden="true">${drawing}</svg>`;
const ACTIONS = [
  '<path d="M4 11.5C4 7.9 7.1 5 12 5s8 2.9 8 6.5-3.1 6.5-8 6.5v3c-4-1.7-8-5-8-9.5z"/>',
  '<path d="M7 19V7m-3 3 3-3 3 3m7-5v12m-3-3 3 3 3-3"/>',
  '<path d="M12 19.5S4 15 4 9.5C4 7 5.9 5 8.2 5c1.6 0 3 .9 3.8 2.3C12.8 5.9 14.2 5 15.8 5 18.1 5 20 7 20 9.5c0 5.5-8 10-8 10z"/>',
  '<path d="M7 4.5h10V20l-5-3.7L7 20z"/>',
]
  .map(icon)
  .join('');
const SOUND = `${icon('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15 9a4 4 0 0 1 0 6m2.5-8.5a7.5 7.5 0 0 1 0 11"/>')}${icon('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5m0-5-5 5"/>')}`;

const STYLE = `
:root{color-scheme:light dark;--ink:light-dark(#0f1419,#e7e9ea);--soft:light-dark(#536471,#71767b);--line:light-dark(#eff3f4,#2f3336);--join:light-dark(#cfd9de,#333639);--link:#1d9bf0}
*{box-sizing:border-box}body{margin:0;font:15px/20px -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;background:light-dark(#fff,#000);color:var(--ink);-webkit-font-smoothing:antialiased}
main{width:min(100%,600px);margin:0 auto;padding-bottom:40vh;border:solid var(--line);border-width:0 1px}
article{position:relative;display:grid;grid-template-columns:40px minmax(0,1fr);gap:0 8px;padding:12px 16px 8px}
article:not(:last-child):after{content:"";position:absolute;left:35px;top:56px;bottom:-8px;width:2px;background:var(--join)}article:last-child{border-bottom:1px solid var(--line)}
.who{width:40px;height:40px;border-radius:50%;object-fit:cover;background:var(--join);display:grid;place-items:center;font-weight:700}
.by{display:flex;gap:4px;color:var(--soft);white-space:nowrap}.by b{color:var(--ink)}
.words{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;min-height:20px;cursor:text}.words:empty:before{content:"Write this post";color:var(--soft)}
.words,textarea{border-radius:4px;box-shadow:0 0 0 6px var(--under,transparent);background:var(--under,transparent);transition:background .12s,box-shadow .12s}.words:hover,textarea{--under:light-dark(#f4f6f7,#111417)}
textarea{display:block;width:100%;margin:0;padding:0;border:0;outline:0;resize:none;overflow:hidden;field-sizing:content;font:inherit;color:inherit;overflow-wrap:anywhere}a{color:var(--link);text-decoration:none}a:hover{text-decoration:underline}
.film{position:relative;margin-top:12px;border-radius:16px;overflow:hidden;border:1px solid var(--join);background:#000;display:grid}video{display:block;width:100%;max-height:510px;cursor:pointer}
.film>span,.film>button{position:absolute;bottom:12px;background:rgb(0 0 0/.77);color:#fff;font:500 13px/20px inherit;font-family:inherit}
.film>span{left:12px;padding:0 6px;border-radius:4px;font-variant-numeric:tabular-nums;pointer-events:none}
.film>button{right:12px;width:32px;height:32px;padding:7px;border:0;border-radius:50%;cursor:pointer}.film>button:after{content:"";position:absolute;inset:-6px}
svg{display:block;width:100%;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linejoin:round;stroke-linecap:round}
.film button svg:last-child,.muted .film button svg:first-child{display:none}.muted .film button svg:last-child{display:block}
.does{display:flex;justify-content:space-between;color:var(--soft);margin-top:12px}.does svg{width:19px}
.which{position:absolute;right:calc(100% + 20px);top:14px;color:var(--soft);font-size:13px;white-space:nowrap;text-align:right}.which span{display:block}.over .count,.trouble .saved{color:light-dark(#c4122f,#ff6b7d)}.which button{all:unset;cursor:pointer;color:var(--link)}.which button:focus-visible{outline:2px solid var(--link)}.which{font-variant-numeric:tabular-nums}
:focus-visible{outline:2px solid var(--link);outline-offset:2px}textarea:focus-visible{outline:0}@media(max-width:1000px){.which{position:static;grid-column:2;display:flex;gap:12px;margin-top:8px;white-space:normal;text-align:left}}`;

// Plays the first at the top of the page, then the one nearest the middle, muted until someone asks for sound, which then stays on from one to the next.
const SCRIPT = `
const films = [...document.querySelectorAll('video')];
let current, held;
const say = v => (v.nextElementSibling.textContent = Math.floor(Math.max(0, v.duration - v.currentTime || 0) / 60) + ':' + String(Math.floor(Math.max(0, v.duration - v.currentTime || 0) % 60)).padStart(2, '0'));
function choose() {
  const middle = scrollY < 40 ? 0 : innerHeight / 2;
  const seen = films.map(v => [v, v.getBoundingClientRect()]).filter(([, r]) => r.top < innerHeight - r.height / 3 && r.bottom > r.height / 3);
  const [next] = seen.sort(([, a], [, b]) => Math.abs((a.top + a.bottom) / 2 - middle) - Math.abs((b.top + b.bottom) / 2 - middle))[0] ?? [];
  if (next === current) return;
  current?.pause();
  current = next;
  held = false;
  if (current) { current.currentTime = 0; play(); }
}
const play = () => current.play().catch(e => e.name === 'NotAllowedError' && sound(false));
function sound(on) {
  document.body.classList.toggle('muted', !on);
  for (const v of films) v.muted = !on;
  for (const b of document.querySelectorAll('.film button')) b.setAttribute('aria-label', on ? 'Mute' : 'Unmute');
}
for (const v of films) {
  v.addEventListener('loadedmetadata', () => say(v));
  v.addEventListener('timeupdate', () => say(v));
  if (v.readyState) say(v);
  v.addEventListener('click', () => { if (v !== current) { current?.pause(); current = v; held = true; } held = !held; held ? v.pause() : play(); });
}
for (const b of document.querySelectorAll('.film button')) b.addEventListener('click', () => { sound(document.body.classList.contains('muted')); if (current?.paused && !held) play(); });
addEventListener('scroll', choose, { passive: true });
addEventListener('resize', choose);
choose();`;

// Clicking a post's words edits them where they are, from the place clicked (a link holds more than it shows), and saves as they're typed.
const EDITING = `
const LINK = ${LINK};
const LIMIT = ${LIMIT};
const escapeHtml = ${escapeHtml};
const linkShown = ${linkShown};
const postLength = ${postLength};
const postHtml = ${postHtml};
const lengthOf = part => (part.nodeName === 'A' && !part.textContent.startsWith('@') ? part.getAttribute('href') : part.textContent).length;
function placeOf(shown, e) {
  const at = document.caretPositionFromPoint?.(e.clientX, e.clientY) ?? (r => r && { offsetNode: r.startContainer, offset: r.startOffset })(document.caretRangeFromPoint?.(e.clientX, e.clientY));
  let before = 0;
  for (const part of shown.childNodes) {
    if (at && part === at.offsetNode) return before + at.offset;
    before += lengthOf(part);
    if (at && part.contains(at.offsetNode)) return before;
  }
  return before;
}
const unsaved = new Set();
for (const post of document.querySelectorAll('article')) {
  const shown = post.querySelector('.words');
  const which = post.querySelector('.which');
  const count = post.querySelector('.count');
  const saved = post.querySelector('.saved');
  let words = JSON.parse(post.dataset.words);
  let onDisk = words;
  let box, timer, saving, theirs;
  const tell = (text, trouble = false) => { saved.textContent = text; which.classList.toggle('trouble', trouble); };
  const measure = () => { const length = postLength(words.trim()); count.textContent = length + ' of ' + LIMIT; which.classList.toggle('over', length > LIMIT); };
  const close = () => { shown.innerHTML = postHtml(words); shown.hidden = false; box?.remove(); box = undefined; };
  // The file changed while its words were being changed here, so nothing is saved until one of the two is chosen.
  function ask(file) {
    theirs = file;
    tell('Changed in its file too. ', true);
    const take = (text, then) => Object.assign(document.createElement('button'), { type: 'button', textContent: text, onclick: () => { onDisk = theirs; theirs = undefined; then(); save(); } });
    saved.append(take('Keep mine', () => {}), ' or ', take('use the file’s', () => { words = onDisk; close(); measure(); }));
  }
  async function save() {
    clearTimeout(timer);
    if (theirs !== undefined) return;
    if (saving) return void (timer = setTimeout(save, 200));
    const now = words.trim();
    if (now === onDisk) { unsaved.delete(post); return tell(saved.textContent && 'Saved'); }
    saving = true;
    try {
      const answer = await fetch('/words/' + encodeURIComponent(post.dataset.name), { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ words: now, was: onDisk }) });
      if (answer.status === 409) ask(await answer.text());
      else if (!answer.ok) throw new Error();
      else {
        onDisk = now;
        if (words.trim() === now) { unsaved.delete(post); tell('Saved'); } else timer = setTimeout(save, 200);
      }
    } catch {
      tell('Not saved. Start the review again and it will be.', true);
      timer = setTimeout(save, 2000);
    } finally { saving = false; }
  }
  function edit(at) {
    if (box) return;
    box = Object.assign(document.createElement('textarea'), { value: words, spellcheck: true, rows: 1 });
    box.setAttribute('aria-label', 'Words of ' + post.dataset.name);
    const fit = () => { if (!CSS.supports('field-sizing', 'content')) { box.style.height = 0; box.style.height = box.scrollHeight + 'px'; } };
    box.addEventListener('input', () => { words = box.value; unsaved.add(post); fit(); measure(); if (theirs === undefined) tell('Saving…'); clearTimeout(timer); timer = setTimeout(save, 500); });
    box.addEventListener('keydown', e => { if (e.key === 'Escape') box.blur(); });
    box.addEventListener('blur', () => { if (!document.hasFocus()) return; words = words.trim(); close(); if (unsaved.has(post)) save(); });
    shown.before(box);
    box.focus({ preventScroll: true });
    box.setSelectionRange(at, at);
    shown.hidden = true;
    fit();
  }
  shown.addEventListener('click', e => { if (!e.target.closest('a') && getSelection().isCollapsed) edit(placeOf(shown, e)); });
  shown.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target === shown) { e.preventDefault(); edit(words.length); } });
}
addEventListener('beforeunload', e => { if (unsaved.size) e.preventDefault(); });`;

function pictureOf(dir: string, { name, picture }: By) {
  if (!picture) return `<div class="who" aria-hidden="true">${escapeHtml(name.slice(0, 1))}</div>`;
  const file = path.join(dir, picture);
  return `<img class="who" alt="" src="data:image/${path.extname(file).slice(1).replace('jpg', 'jpeg')};base64,${fs.readFileSync(file).toString('base64')}">`;
}

const hasSound = (film: string) => !!spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', film], { encoding: 'utf8' }).stdout?.trim();

const wordsFile = (dir: string, edit: Edit) => path.join(dir, edit.cut ?? '', 'words.md');
const wordsOf = (dir: string, edit: Edit) => {
  const kept = wordsFile(dir, edit);
  return fs.existsSync(kept) ? fs.readFileSync(kept, 'utf8').trim() : (summaryOf(readEdit(edit.file)).about ?? '');
};
const filmFile = (renders: string, { name }: Edit) => {
  const file = [`${name}.mp4`, `${name}-rough.mp4`].find(file => fs.existsSync(path.join(renders, file)));
  if (!file) throw new Error(`${name} hasn't been made yet: --rough or --final.`);
  return file;
};

function pageOf(dir: string, edits: Edit[]) {
  const { renders } = workOf(dir);
  const says = path.join(dir, 'posted-by.json');
  const by: By = fs.existsSync(says) ? JSON.parse(fs.readFileSync(says, 'utf8')) : { name: path.basename(dir) };
  const picture = pictureOf(dir, by);
  const posts = edits.map(edit => {
    const file = filmFile(renders, edit);
    const words = wordsOf(dir, edit);
    const length = postLength(words);
    const name = escapeHtml(edit.name);
    return `<article aria-label="${name}" data-name="${name}" data-words="${escapeHtml(JSON.stringify(words))}"><div>${picture}</div><div><div class="by"><b>${escapeHtml(by.name)}</b>${by.handle ? `<span>@${escapeHtml(by.handle)}</span>` : ''}</div><div class="words" tabindex="0" title="Click to edit">${postHtml(words)}</div><div class="film"><video src="/films/${encodeURIComponent(file)}?${Math.round(fs.statSync(path.join(renders, file)).mtimeMs)}" muted loop playsinline preload="metadata"></video><span></span>${hasSound(path.join(renders, file)) ? `<button type="button" aria-label="Unmute">${SOUND}</button>` : ''}</div><div class="does">${ACTIONS}</div></div><div class="which${length > LIMIT ? ' over' : ''}"><span>${name}${file.endsWith('-rough.mp4') ? ', rough cut' : ''}</span><span class="count">${length} of ${LIMIT}</span><span class="saved" role="status"></span></div></article>`;
  });
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(by.name)}: ${escapeHtml(path.basename(dir))}</title><style>${STYLE}</style><body class="muted"><main>${posts.join('')}</main><script>${SCRIPT}${EDITING}</script></body></html>\n`;
}

/** Sends a film, or the part of it a player asks for. */
function sendFilm(file: string, range: string | undefined, response: http.ServerResponse) {
  const { size } = fs.statSync(file);
  const [, from, to] = /^bytes=(\d*)-(\d*)$/.exec(range ?? '') ?? [];
  const start = from ? Number(from) : to ? Math.max(0, size - Number(to)) : 0;
  const end = from && to ? Math.min(Number(to), size - 1) : size - 1;
  if (start > end) return void response.writeHead(416, { 'content-range': `bytes */${size}` }).end();
  response.writeHead(range ? 206 : 200, { 'content-type': 'video/mp4', 'accept-ranges': 'bytes', 'content-length': end - start + 1, ...(range ? { 'content-range': `bytes ${start}-${end}/${size}` } : {}) });
  const film = fs.createReadStream(file, { start, end }).on('error', () => response.destroy());
  response.on('close', () => film.destroy());
  film.pipe(response);
}

async function bodyOf(request: http.IncomingMessage) {
  let body = '';
  for await (const part of request.setEncoding('utf8')) if ((body += part).length > 100_000) throw new Error('Too long.');
  return JSON.parse(body) as { words?: unknown; was?: unknown };
}

/** The page, its films, and where its words are saved. Only the page itself may save: another site open in the browser can't. */
export function reviewServer(dir: string, edits: Edit[]) {
  return http.createServer(async (request, response) => {
    const say = (status: number, text = '', type = 'text/plain') => response.writeHead(status, { 'content-type': `${type}; charset=utf-8`, 'cache-control': 'no-store' }).end(text);
    try {
      const { host = '', origin } = request.headers;
      if (!/^(localhost|127\.0\.0\.1):\d+$/.test(host)) return void say(403);
      const [, where, name] = new URL(request.url ?? '/', `http://${host}`).pathname.split('/').map(decodeURIComponent);
      if (request.method === 'GET' && !where) return void say(200, pageOf(dir, edits), 'text/html');
      if (request.method === 'GET' && where === 'set') return void say(200, dir);
      if (request.method === 'GET' && where === 'films') {
        const edit = edits.find(edit => name === `${edit.name}.mp4` || name === `${edit.name}-rough.mp4`);
        const file = path.join(workOf(dir).renders, name ?? '');
        return void (edit && fs.existsSync(file) ? sendFilm(file, request.headers.range, response) : say(404));
      }
      if (request.method === 'PUT' && where === 'words') {
        const edit = edits.find(edit => edit.name === name);
        if (!edit) return void say(404);
        if (origin !== `http://${host}` || !request.headers['content-type']?.startsWith('application/json')) return void say(403);
        const { words, was } = await bodyOf(request);
        if (typeof words !== 'string') return void say(400);
        // Someone else, such as an agent, may have changed the file since the page read it.
        if (was !== wordsOf(dir, edit)) return void say(409, wordsOf(dir, edit));
        fs.writeFileSync(wordsFile(dir, edit), `${words.trim()}\n`);
        return void say(200);
      }
      say(404);
    } catch (error) {
      if (response.headersSent) response.destroy();
      else say(500, (error as Error).message);
    }
  });
}

const PORT = 5191;

/** Serves the page until it's stopped, and opens it. A set already being served is opened as it is. */
export async function reviewPage(dir: string, edits: Edit[]) {
  for (const edit of edits) {
    filmFile(workOf(dir).renders, edit);
    const over = postLength(wordsOf(dir, edit)) - LIMIT;
    if (over > 0) console.warn(`  Look at this: ${edit.name}'s words are ${over} over ${LIMIT}.`);
  }
  const show = (port: number, note: string) => {
    const url = `http://localhost:${port}/`;
    console.log(`${url}: ${note}`);
    if (process.platform === 'darwin' && process.stdout.isTTY) spawn('open', [url], { stdio: 'ignore' });
  };
  for (let port = PORT; port < PORT + 10; port++) {
    const server = reviewServer(dir, edits);
    const free = await new Promise<boolean>((resolve, reject) => {
      server.once('error', (error: NodeJS.ErrnoException) => (error.code === 'EADDRINUSE' ? resolve(false) : reject(error)));
      server.listen(port, '127.0.0.1', () => resolve(true));
    });
    if (free) return show(port, `${edits.length} posts. Click a post's words to edit them; they're saved as you type. Ctrl-C stops it.`);
    const there = await fetch(`http://127.0.0.1:${port}/set`, { signal: AbortSignal.timeout(1000) }).then(answer => answer.text(), () => '');
    if (there === dir) return show(port, 'already open, from another run of this command.');
  }
  throw new Error(`Nothing is free between ports ${PORT} and ${PORT + 9}.`);
}

// One page to read and watch a set of films on, as the thread it will be on X: each film under its words (words.md, in the film's own
// folder of the set), posted by whoever posted-by.json says. It's a file beside the films, so it opens without a studio.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { escapeHtml, LIMIT, postHtml, postLength } from '../post.ts';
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
.words{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}a{color:var(--link);text-decoration:none}a:hover{text-decoration:underline}
.film{position:relative;margin-top:12px;border-radius:16px;overflow:hidden;border:1px solid var(--join);background:#000;display:grid}video{display:block;width:100%;max-height:510px;cursor:pointer}
.film>span,.film>button{position:absolute;bottom:12px;background:rgb(0 0 0/.77);color:#fff;font:500 13px/20px inherit;font-family:inherit}
.film>span{left:12px;padding:0 6px;border-radius:4px;font-variant-numeric:tabular-nums;pointer-events:none}
.film>button{right:12px;width:32px;height:32px;padding:7px;border:0;border-radius:50%;cursor:pointer}.film>button:after{content:"";position:absolute;inset:-6px}
svg{display:block;width:100%;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linejoin:round;stroke-linecap:round}
.film button svg:last-child,.muted .film button svg:first-child{display:none}.muted .film button svg:last-child{display:block}
.does{display:flex;justify-content:space-between;color:var(--soft);margin-top:12px}.does svg{width:19px}
.which{position:absolute;right:calc(100% + 20px);top:14px;color:var(--soft);font-size:13px;white-space:nowrap;text-align:right}.over{color:light-dark(#c4122f,#ff6b7d)}
:focus-visible{outline:2px solid var(--link);outline-offset:2px}@media(max-width:1000px){.which:not(.over){display:none}.which.over{position:static;grid-column:2;text-align:left}}`;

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

function pictureOf(dir: string, { name, picture }: By) {
  if (!picture) return `<div class="who" aria-hidden="true">${escapeHtml(name.slice(0, 1))}</div>`;
  const file = path.join(dir, picture);
  return `<img class="who" alt="" src="data:image/${path.extname(file).slice(1).replace('jpg', 'jpeg')};base64,${fs.readFileSync(file).toString('base64')}">`;
}

const hasSound = (film: string) => !!spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', film], { encoding: 'utf8' }).stdout?.trim();

export function reviewPage(dir: string, edits: Edit[]) {
  const { renders } = workOf(dir);
  const says = path.join(dir, 'posted-by.json');
  const by: By = fs.existsSync(says) ? JSON.parse(fs.readFileSync(says, 'utf8')) : { name: path.basename(dir) };
  const picture = pictureOf(dir, by);
  const posts = edits.map(edit => {
    const file = [`${edit.name}.mp4`, `${edit.name}-rough.mp4`].find(name => fs.existsSync(path.join(renders, name)));
    if (!file) throw new Error(`${edit.name} hasn't been made yet: --rough or --final.`);
    const kept = path.join(dir, edit.cut ?? '', 'words.md');
    const words = fs.existsSync(kept) ? fs.readFileSync(kept, 'utf8').trim() : (summaryOf(readEdit(edit.file)).about ?? '');
    const over = postLength(words) - LIMIT;
    if (over > 0) console.warn(`  Look at this: ${edit.name}'s words are ${over} over ${LIMIT}.`);
    const which = `${edit.name}${file.endsWith('-rough.mp4') ? ', rough cut' : ''}${over > 0 ? `, ${over} over` : ''}`;
    return `<article aria-label="${escapeHtml(edit.name)}"><div>${picture}</div><div><div class="by"><b>${escapeHtml(by.name)}</b>${by.handle ? `<span>@${escapeHtml(by.handle)}</span>` : ''}</div><p class="words">${postHtml(words)}</p><div class="film"><video src="${encodeURIComponent(file)}" muted loop playsinline preload="metadata"></video><span></span>${hasSound(path.join(renders, file)) ? `<button type="button" aria-label="Unmute">${SOUND}</button>` : ''}</div><div class="does">${ACTIONS}</div></div><div class="which${over > 0 ? ' over' : ''}">${escapeHtml(which)}</div></article>`;
  });
  const to = path.join(renders, 'review.html');
  fs.writeFileSync(
    to,
    `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(by.name)}: ${escapeHtml(path.basename(dir))}</title><style>${STYLE}</style><body class="muted"><main>${posts.join('')}</main><script>${SCRIPT}</script></body></html>\n`,
  );
  console.log(`${path.relative(process.cwd(), to)}: ${posts.length} posts.`);
  if (process.platform === 'darwin' && process.stdout.isTTY) spawn('open', [to], { stdio: 'ignore' });
}

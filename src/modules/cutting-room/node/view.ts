// A page of everything an experiment made, to hear, watch and compare. One file, with nothing to run: it opens from the folder.
import fs from 'node:fs';
import path from 'node:path';
import { megabytes } from './room.ts';

const KINDS: [string, RegExp][] = [
  ['sound', /\.(mp3|m4a|wav|aac|ogg|flac|aiff?)$/i],
  ['video', /\.(mp4|m4v|mov|webm)$/i],
  ['picture', /\.(png|jpe?g|webp|avif|gif|svg)$/i],
];
export const VIEW = 'view.html';

const text = (value: string) =>
  value.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);

function pieces(folder: string) {
  return fs
    .readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile() && !entry.parentPath.split(path.sep).includes('node_modules'))
    .flatMap(entry => {
      const kind = KINDS.find(([, is]) => is.test(entry.name))?.[0];
      if (!kind) return [];
      const full = path.join(entry.parentPath, entry.name);
      const { size, mtimeMs } = fs.statSync(full);
      const file = path.relative(folder, full);
      return [{ kind, file, full, size, made: mtimeMs, in: path.dirname(file), src: file.split(path.sep).map(encodeURIComponent).join('/') }];
    });
}

const STYLE = `
:root{color-scheme:light dark;--ink:light-dark(#1c1a17,#ece8e1);--dim:light-dark(#6b665e,#a09a90);--line:light-dark(#ddd8cf,#35322d);--paper:light-dark(#faf8f4,#151412)}
*{box-sizing:border-box}body{margin:0;padding:32px;background:var(--paper);color:var(--ink);font:15px/1.5 system-ui,sans-serif}
header{display:flex;flex-wrap:wrap;gap:8px 24px;align-items:baseline;margin-bottom:32px}h1{font-size:22px;margin:0;margin-right:auto}h2{font-size:15px;margin:32px 0 12px;padding-top:12px;border-top:1px solid var(--line)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:24px 16px}.grid+.grid{margin-top:24px}figure{margin:0;min-width:0}
img,video{display:block;width:100%;aspect-ratio:16/10;object-fit:contain;background:light-dark(#efebe4,#0c0b0a);border-radius:6px}audio{display:block;width:100%}
figcaption{margin-top:8px;overflow-wrap:anywhere}small{color:var(--dim)}button{all:unset;cursor:pointer;color:var(--dim);font-size:13px;text-decoration:underline;text-underline-offset:3px}button:focus-visible{outline:2px solid}
`;
// One plays at a time. With the box ticked, the next starts where the last had got to, to compare two versions of the same moment.
const SCRIPT = `
let last;const keep=document.querySelector('#keep');
for(const it of document.querySelectorAll('audio,video'))it.addEventListener('play',()=>{if(last&&last!==it){last.pause();if(keep.checked&&last.currentTime<it.duration)it.currentTime=last.currentTime}last=it});
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;await navigator.clipboard.writeText(b.dataset.path);b.textContent='Copied';setTimeout(()=>b.textContent='Copy path',1500)});
`;

/** Writes the page in the experiment's folder and returns its path. */
export function view(folder: string) {
  const all = pieces(folder).sort((a, b) => b.made - a.made);
  if (!all.length) throw new Error(`There is no sound, video or picture in ${folder}`);
  const groups = new Map<string, typeof all>();
  for (const piece of all) groups.set(piece.in, [...(groups.get(piece.in) ?? []), piece]);
  const show = (piece: (typeof all)[number]) => {
    const name = text(path.basename(piece.file));
    const media =
      piece.kind === 'sound'
        ? `<audio controls preload="metadata" src="${piece.src}" aria-label="${name}"></audio>`
        : piece.kind === 'video'
          ? `<video controls preload="metadata" src="${piece.src}" aria-label="${name}"></video>`
          : `<a href="${piece.src}"><img loading="lazy" src="${piece.src}" alt="${name}"></a>`;
    return `<figure>${media}<figcaption>${name}<br><small>${megabytes(piece.size)}, ${new Date(piece.made).toLocaleString('en', { dateStyle: 'medium', timeStyle: 'short' })}</small> <button data-path="${text(piece.full)}">Copy path</button></figcaption></figure>`;
  };
  const plays = all.some(piece => piece.kind !== 'picture');
  const title = text(path.basename(folder));
  const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title}</title><style>${STYLE}</style>
<header><h1>${title}</h1><small>${all.length} pieces, newest first</small><label${plays ? '' : ' hidden'}><input type="checkbox" id="keep"> Keep my place when I switch</label></header>
${[...groups].map(([where, its]) => `<section><h2>${text(where === '.' ? 'Top folder' : where)}</h2>${KINDS.map(([kind]) => its.filter(piece => piece.kind === kind)).filter(same => same.length).map(same => `<div class="grid">${same.map(show).join('\n')}</div>`).join('\n')}</section>`).join('\n')}
<script>${SCRIPT}</script></html>\n`;
  const file = path.join(folder, VIEW);
  fs.writeFileSync(file, html);
  return file;
}

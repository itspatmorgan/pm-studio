// One page to look through a set of films on, in order and at the size of a phone, with the words that go around each: words.md, in the
// film's own folder of the set. It's a file beside the films, so it opens without a studio.
import fs from 'node:fs';
import path from 'node:path';
import { summaryOf } from '../timeline.ts';
import type { Edit } from './edits.ts';
import { readEdit } from './scripts.ts';
import { workOf } from './workspace.ts';

const escape = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export function reviewPage(dir: string, edits: Edit[]) {
  const { renders } = workOf(dir);
  const films = edits.map(edit => {
    const [file] = [`${edit.name}.mp4`, `${edit.name}-rough.mp4`].filter(name => fs.existsSync(path.join(renders, name)));
    if (!file) throw new Error(`${edit.name} hasn't been made yet: --rough or --final.`);
    const words = path.join(dir, edit.cut ?? '', 'words.md');
    return { ...edit, video: file, rough: file.endsWith('-rough.mp4'), ...summaryOf(readEdit(edit.file)), words: fs.existsSync(words) ? fs.readFileSync(words, 'utf8').trim() : '' };
  });
  const to = path.join(renders, 'review.html');
  fs.writeFileSync(
    to,
    `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escape(path.basename(dir))}</title><style>
:root{color-scheme:light dark}body{margin:0;font:15px/1.4 system-ui;background:Canvas;color:CanvasText}main{max-width:598px;margin:0 auto;border:solid color-mix(in srgb,CanvasText 14%,Canvas);border-width:0 1px}article{padding:16px;border-bottom:1px solid color-mix(in srgb,CanvasText 14%,Canvas)}h2{margin:0 0 8px;font-size:13px;font-weight:500;opacity:.65}p{margin:0 0 12px;overflow-wrap:anywhere}video{display:block;width:100%;border-radius:16px;background:#000}
</style><main>${films
      .map(f => `<article><h2>${escape(f.name)} · ${f.length}s${f.rough ? ' · rough cut' : ''}</h2>${(f.words || f.about || '').split(/\n{2,}/).map(p => `<p>${escape(p)}</p>`).join('')}<video src="${encodeURIComponent(f.video)}" controls muted loop playsinline preload="metadata"></video></article>`)
      .join('')}</main><script>
const seen = new IntersectionObserver(all => all.forEach(({ target, intersectionRatio: r }) => (r > 0.6 ? target.play().catch(() => {}) : target.pause())), { threshold: [0, 0.6, 1] });
document.querySelectorAll('video').forEach(v => seen.observe(v));
</script></html>\n`,
  );
  console.log(`${path.relative(process.cwd(), to)}: ${films.length} films.`);
}

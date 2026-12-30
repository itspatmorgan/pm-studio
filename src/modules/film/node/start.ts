// Starts a video: pnpm film ada/launch/videos/hero --new. One take and one edit for each shape, with only what has to be written left out,
// so a new video begins with today's way of making one rather than another video's copy.
import fs from 'node:fs';
import path from 'node:path';
import { folderFor, newVideo, parseVideo, writeVideo } from '../video.ts';
import { videoFolder, ROOT } from './workspace.ts';
import { SHAPES } from './sizes.ts';

const TAKE = `import type { Take } from '@module/film';

// What this recording shows, and why it's filmed this way.
export default {
  address: '/prototypes/<id>/artifacts/<id>',
  async play({ mark, hold }) {
    mark('opens');
    await hold(4000);
  },
} satisfies Take;
`;

const edit = (system: string, { width, height }: { width: number; height: number }) => `<!doctype html>
<html lang="en" data-system="${system}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${width}, height=${height}" />
    <title>Video</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <script src="assets/shared-copy/cuts.js"></script>
    <link rel="stylesheet" href="assets/shared-copy/look.css" />
    <style>
      html, body, #root { width: ${width}px; height: ${height}px; }
    </style>
  </head>
  <body>
    <!-- Shots follow each other, and notes follow their shots: only lengths are written. The README's "The edit" has every setting. -->
    <div id="root" data-composition-id="main" data-type="reel" data-about="What the video shows, in a sentence" data-width="${width}" data-height="${height}">
      <video id="shot-1" data-about="What happens in this shot" data-caption="What the page says beside it" class="clip shot" src="assets/footage/opens.mp4" data-from="opens" data-duration="4" muted playsinline></video>
      <div data-say="ask" data-in="shot-1" class="clip ask" style="left: 440px; top: 150px"><p>What you ask for.</p></div>
    </div>
    <script>
      const tl = gsap.timeline({ paused: true });
      film(tl);
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
`;

/** The system whose look a video can be drawn in: the one that has it. */
function systemWithLook() {
  const systems = path.join(ROOT, 'src', 'systems');
  const having = fs.readdirSync(systems).filter(name => fs.existsSync(path.join(systems, name, 'assets', 'film', 'look.css')));
  if (!having.length) throw new Error('No design system has a look for videos yet: src/systems/<system>/assets/film/look.css.');
  return having[0];
}

export function startVideo(said: string, shapes: string[]) {
  for (const shape of shapes) if (!SHAPES[shape]) throw new Error(`No shape “${shape}”. There are ${Object.keys(SHAPES).join(', ')}.`);
  // One started in the studio has its file already, under any name.
  const own = path.basename(said, '.otio');
  const beside = path.resolve(ROOT, 'src/prototypes', path.dirname(said).replace(/^(src\/prototypes\/|(?=[^/]))/, ''));
  const waiting = fs.existsSync(path.join(beside, `${own}.otio`));
  const dir = videoFolder(path.join(path.dirname(said), waiting ? folderFor(own) : own));
  if (fs.existsSync(dir)) throw new Error(`${path.relative(ROOT, dir)}/ is a video already.`);
  const system = systemWithLook();
  for (const shape of shapes) {
    fs.mkdirSync(path.join(dir, shape), { recursive: true });
    fs.writeFileSync(path.join(dir, shape, 'index.html'), edit(system, SHAPES[shape]));
  }
  fs.writeFileSync(path.join(dir, 'opens.take.ts'), TAKE);
  // The video itself, beside _film/: what it opens as in the studio.
  const name = path.basename(dir);
  const files = shapes.map((shape, i) => ({ shape, file: path.join(path.dirname(path.dirname(dir)), `${waiting ? own : name}${i ? `-${shape}` : ''}.otio`) }));
  for (const { shape, file } of files) {
    const edit = `_film/${name}/${shape}`;
    const source = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : newVideo(path.basename(file, '.otio'), edit);
    const video = parseVideo(source);
    if (!video) throw new Error(`${path.relative(ROOT, file)} isn’t a video that can be read.`);
    fs.writeFileSync(file, writeVideo(source, { ...video, edit }));
  }
  console.log(`${path.relative(process.cwd(), dir)}/ has a take and ${shapes.length === 1 ? 'an edit' : `${shapes.length} edits`}, in ${system}’s look. It opens as ${files.map(({ file }) => path.relative(process.cwd(), file)).join(' and ')}, and plays once it's filmed. Write its story first.`);
}

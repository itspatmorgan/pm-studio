import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { isClipAddress, type FeaturedVisual } from './featured.ts';

// Featured clips live in their visual's project (src/visuals/<project>/…), which the dev server already serves at the
// site's root. The published site gets only what the manifest publishes: after the build, each clip address in
// contributions.visuals.featured is copied from src/ to the same place in dist/, so a website reads the same address in
// development and in production. Nothing else in a project is published this way.
export default function visuals(): Plugin[] {
  let outDir = '';
  let srcDir = '';
  return [
    {
      name: 'studio-visuals-clips',
      apply: 'build',
      configResolved(config) {
        outDir = path.resolve(config.root, config.build.outDir);
        srcDir = path.resolve(config.root);
      },
      closeBundle() {
        const manifest = path.join(outDir, 'prototypes', 'manifest.json');
        if (!fs.existsSync(manifest)) return;
        const { contributions } = JSON.parse(fs.readFileSync(manifest, 'utf8')) as {
          contributions?: { visuals?: { featured?: FeaturedVisual[] } };
        };
        for (const { clip } of contributions?.visuals?.featured ?? [])
          for (const address of clip ? [clip.video, clip.poster] : []) {
            // The build's own check refuses a clip outside its project; this keeps the copy inside /visuals/ regardless.
            if (!isClipAddress(address)) throw new Error(`Visuals: won't publish ${address}, which isn't a clip address.`);
            const from = path.join(srcDir, address);
            if (!fs.existsSync(from)) throw new Error(`Visuals: ${path.relative(process.cwd(), from)} is missing.`);
            const to = path.join(outDir, address);
            fs.mkdirSync(path.dirname(to), { recursive: true });
            fs.copyFileSync(from, to);
          }
      },
    },
  ];
}

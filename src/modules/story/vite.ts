import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { inPrototype, STORY, STORYBOARD, writeStory } from './node/story.ts';

// A storyboard saved writes its story again, so the canvas and the document never tell two versions of it (node/story.ts).
export default function story(): Plugin {
  return {
    name: 'studio-story',
    apply: 'serve',
    configureServer(server) {
      server.watcher.on('change', file => {
        // Only a prototype that has a story: any prototype may have a canvas by this name.
        if (path.basename(file) !== STORYBOARD || !inPrototype(process.cwd(), file) || !fs.existsSync(path.join(path.dirname(file), STORY))) return;
        try {
          writeStory(path.dirname(file));
        } catch (error) {
          server.config.logger.warn(`Story: couldn’t write the story of ${path.basename(path.dirname(file))}. ${(error as Error).message}`);
        }
      });
    },
  };
}

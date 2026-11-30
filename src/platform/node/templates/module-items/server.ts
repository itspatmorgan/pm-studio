// __LABEL__'s routes (POST /__studio/__ID__/<route>), on the platform's route contract (src/platform/context/modules.md,
// "Module routes"). Each says who may call it, checks its input, and writes through `content`, the section's files with
// its authority. Dev only: the published site has no server.
//
// create: starts an item. It takes a title, makes whoever asks its owner and first maintainer, and writes
// src/__ID__/<folder>/meta.json with every field written out, and a first document, notes.md, for the item to open on
// (the dev server gives it its permanent identity). The folder is named from the title; a taken name gets a number.
import fs from 'node:fs';
import path from 'node:path';
import { createResourceId } from '#studio/files';
import { defineRoutes, objectInput, RouteError } from '#studio/module';

const MAX_TITLE = 80;
const folderOf = (title: string) =>
  title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
    .replace(/-+$/, '') || 'item';

export default defineRoutes({
  create: {
    allow: 'contributor',
    input: (body: unknown) => {
      const title = objectInput(body).title;
      if (typeof title !== 'string' || !title.trim() || title.trim().length > MAX_TITLE)
        throw new RouteError(`Give it a title, up to ${MAX_TITLE} characters.`);
      return { title: title.trim() };
    },
    run: ({ input, asker, content }) => {
      if (!asker.id) throw new RouteError('Set yourself up as a contributor first.', 403);
      const base = folderOf(input.title);
      let folder = base;
      for (let n = 2; fs.existsSync(path.join(content!.dir, folder)); n++) folder = `${base}-${n}`;
      const meta = {
        formatVersion: 1,
        studioId: createResourceId(),
        title: input.title,
        created: new Date().toISOString().slice(0, 10),
        ownerContributorId: asker.id,
        systemId: null,
        maintainers: [asker.key],
      };
      content!.write(`${folder}/meta.json`, `${JSON.stringify(meta, null, 2)}\n`);
      content!.write(`${folder}/notes.md`, `# ${input.title}\n`);
      return { studioId: meta.studioId };
    },
  },
});

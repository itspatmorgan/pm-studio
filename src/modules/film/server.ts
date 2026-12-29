// What a prototype's Films page asks for: its films as they stand, and saving a post's words.
import { defineRoutes, objectInput, RouteError } from '#studio/module';
import type { PrototypeRef, WordsChange } from './films.ts';
import { filmsOf, prototypeAt, saveWords } from './node/films.ts';

const LONGEST = 20_000;

function textsOf<Key extends string>(body: unknown, keys: readonly Key[]) {
  const said = objectInput(body);
  for (const key of keys) if (typeof said[key] !== 'string' || said[key].length > LONGEST) throw new RouteError(`Say its ${key}.`);
  return said as Record<Key, string>;
}

export default defineRoutes<{ list: PrototypeRef; words: WordsChange }>({
  list: {
    allow: 'anyone',
    input: body => textsOf(body, ['contributor', 'prototype']),
    run: ({ input, root }) => ({ folders: filmsOf(root, input) }),
  },
  words: {
    allow: 'contributor',
    input: body => textsOf(body, ['contributor', 'prototype', 'place', 'name', 'words', 'was']),
    run({ input, asker, root }) {
      if (asker.role !== 'admin' && asker.key !== input.contributor) throw new RouteError('Only this prototype’s owner can change its posts.', 403);
      const prototype = prototypeAt(root, input);
      const answer = prototype && saveWords(prototype, input);
      if (!answer) throw new RouteError('This post no longer exists.', 404);
      return answer;
    },
  },
});

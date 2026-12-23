import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickOf, type Scenes } from './story.ts';

const at = (status?: 'selected' | 'rejected') => ({ default: () => null, visual: { format: 'scene', type: 'case-study-scene', status } }) as Scenes[string];

test('a story shows a scene at its pick', () => {
  assert.equal(pickOf({ '../hero/v01.tsx': at('selected'), '../hero/v02.tsx': at() }, 'hero')?.version, 'v01');
});

test('with no pick, it shows the newest that isn’t rejected', () => {
  assert.equal(pickOf({ '../hero/v01.tsx': at(), '../hero/v02.tsx': at(), '../hero/v03.tsx': at('rejected') }, 'hero')?.version, 'v02');
});

test('a scene is found by its whole folder name', () => {
  assert.equal(pickOf({ '../old-hero/v01.tsx': at() }, 'hero'), null);
});

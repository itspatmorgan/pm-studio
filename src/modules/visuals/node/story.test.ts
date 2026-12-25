import assert from 'node:assert/strict';
import { test } from 'node:test';
import { storyOf } from './story.ts';

const frame = (id: string, x: number, y: number, name = id) => ({ id, type: 'frame', name, x, y, height: 700 });
const text = (frameId: string | null, y: number, words: string, more = {}) => ({ id: words, type: 'text', x: 0, y, height: 20, text: words, frameId, ...more });
const embed = (frameId: string, y: number, id: string) => ({ id: `e${id}`, type: 'embeddable', x: 0, y, height: 300, frameId, link: `/prototypes/p/artifacts/${id}` });

test('a storyboard reads in rows, as one line each, without its notes', () => {
  const { title, body } = storyOf(
    [
      text(null, -200, 'The story'),
      text(null, -150, 'How to use this canvas'),
      frame('c', 0, 900), text('c', 910, 'Third'), embed('c', 1000, 'c1'),
      // A few pixels off its row's line, as a dragged frame is.
      frame('b', 700, -8), text('b', 10, 'Second'), embed('b', 100, 'b1'),
      frame('a', 0, 0), text('a', 10, 'First, broken\nto fit'), text('a', 60, 'Its line'), embed('a', 100, 'a1'),
      text('a', 500, '1. One\n2. Two, lo-\nfi and\nmore'), text('a', 600, 'A sticky note', { containerId: 'note' }),
      frame('w', 700, 900), text('w', 910, 'Only words'), text('w', 960, 'Still part of\nthe story'),
      frame('n', 1400, 0, 'Review notes'), text('n', 10, 'Notes'),
    ],
    id => (id === 'c1' ? undefined : { name: id, path: `${id}/v01.tsx` }),
  );
  assert.equal(title, 'The story');
  assert.deepEqual(body.trim().split('\n\n').slice(1), [
    '## First, broken to fit',
    'Its line',
    '![a1](./a1/v01.tsx)',
    '1. One\n2. Two, lo-fi and more',
    '## Second',
    '![b1](./b1/v01.tsx)',
    '## Third',
    '## Only words',
    'Still part of the story',
  ]);
});

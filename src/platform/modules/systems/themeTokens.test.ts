import { test } from 'node:test';
import assert from 'node:assert/strict';
import { themeTokens } from './themeTokens.ts';

const read = (css: string) => themeTokens(css, 'demo-theme').map(t => [t.name, t.subgroup, t.about]);

test('a theme names its own color groups, and other tokens stay where they were', () => {
  const css = `/* About the file */
    .demo-theme {
      /* @group Primary: The main action. */
      --primary: #00f; /* 40 */
      --color-on-primary: #fff;
      /* @group Lines */
      --color-outline: #777;
      --radius-sm: 4px;
    }
    .demo-theme[data-color-mode="dark"] { --primary: #ccf; }`;
  assert.deepEqual(read(css), [
    ['--primary', 'Primary', 'The main action.'],
    ['--color-on-primary', 'Primary', 'The main action.'],
    ['--color-outline', 'Lines', ''],
    ['--radius-sm', null, undefined],
  ]);
});

test('without groups, colors are sorted by their names', () => {
  assert.deepEqual(read('.demo-theme { /* Brand */ --primary: #00f; --color-blue-500: #11f; --color-ink: #111; }'), [
    ['--primary', 'Actions', undefined],
    ['--color-blue-500', 'Blue', undefined],
    ['--color-ink', null, undefined],
  ]);
});

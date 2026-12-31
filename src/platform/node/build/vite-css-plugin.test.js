// The fonts stay in a stylesheet of their own, so replacing the styles never makes the browser load them again.
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import postcss from 'postcss';
import plugin, { fontsOf, keepSystem, stylesWhenChanged, takeFonts } from './vite-css-plugin.js';

const css = `@layer base { .a { color: red } @font-face { font-family: 'B'; src: url(b.woff2) } }
@font-face { font-family: 'A'; src: url(a.woff2) }
.b { font-family: 'A' }`;

test('the styles keep everything but the fonts, and the fonts nothing else', () => {
  const root = postcss.parse(css);
  takeFonts(root);
  const styles = root.toString();
  assert.doesNotMatch(styles, /@font-face/);
  assert.match(styles, /\.a \{ color: red \}[\s\S]*\.b \{ font-family: 'A' \}/);
  const fonts = fontsOf(css);
  assert.equal(fonts.match(/@font-face/g).length, 2);
  assert.doesNotMatch(fonts, /\.a|\.b|@layer/);
});

const whole = `@layer theme, base, utilities;
@layer theme { .a-theme, .b-theme { --color: initial } }
@layer base { .a-theme { margin: 0 } }
@layer utilities {
  .shared { color: red }
  @scope (.a-theme) to (.b-theme) { .flex { display: flex } }
  @scope (.b-theme) to (.a-theme) { .flex { display: flex } }
  @scope (.prototype-unstyled) to (.a-theme, .b-theme) { .flex { display: flex } }
}
.a-theme { --color: red }
.a-theme[data-color-mode='dark'] { --color: pink }
.a-theme-extra { color: blue }
.b-theme { --color: green }
.a-theme, .b-theme { --both: 1 }
.prototype-unstyled { color: black }
@media (min-width: 1px) { .b-theme { --wide: 1 } }
@media (min-width: 2px) { .b-theme { --wide: 2 } .a-theme { --wide: 2 } }
@keyframes spin { to { rotate: 1turn } }
.last { color: red }`;
const classes = ['a-theme', 'b-theme', 'prototype-unstyled'];
const part = keep => {
  const root = postcss.parse(whole);
  keepSystem(root, classes, keep);
  return root.toString().replace(/\s+/g, ' ');
};

test('a system’s stylesheet holds its own rules, with the layers in the styles’ order', () => {
  const css = part('b-theme');
  assert.match(css, /^@layer theme, base, utilities;/);
  assert.match(css, /@scope \(\.b-theme\)/);
  assert.match(css, /--color: green/);
  assert.match(css, /--wide: 1/);
  assert.doesNotMatch(css, /@scope \(\.a-theme\)|--color: red|--both|--wide: 2|spin|\.last|\.shared/);
  assert.match(part('a-theme'), /--color: pink/);
  assert.match(part('prototype-unstyled'), /@scope \(\.prototype-unstyled\)/);
});

test('every page’s styles keep what belongs to no one system', () => {
  const css = part(null);
  assert.doesNotMatch(css, /@scope|--color: (red|pink|green)|--wide: 1/);
  for (const kept of ['.shared', 'margin: 0', '.a-theme-extra', '--both', '--wide: 2', 'spin', '.last', 'color: black'])
    assert.ok(css.includes(kept), kept);
});

test('no rule is lost or in two stylesheets', () => {
  const rules = css => [...css.matchAll(/\{([^{}]*)\}/g)].map(match => match[1].trim()).sort();
  assert.deepEqual([null, ...classes].flatMap(keep => rules(part(keep))).sort(), rules(whole.replace(/\s+/g, ' ')));
});

// Tailwind's plugin as Vite runs it: its CSS has the classes in `classes`, and `view` is the entry that makes the
// stylesheet depend on a view it read.
const edited = async (file, change) => {
  const classes = new Set(['flex']);
  const generate = {
    name: '@tailwindcss/vite:generate:serve',
    transform: { handler: async code => ({ code: `${code} ${[...classes].join(' ')}` }) },
  };
  const plugins = stylesWhenChanged([generate]);
  const environment = { name: 'client' };
  const id = path.resolve('src/platform/app/styles.css');
  await generate.transform.handler.call({ environment }, 'styles', id);
  change(classes);
  const component = { id: file, importers: new Set() };
  const view = { id: null, importers: new Set([{ id }]) };
  const kept = await plugins[0].hotUpdate.handler.call({ environment }, { file, modules: [component, view] });
  return { kept: kept ?? [component, view], component, view };
};

test('an edit that adds no class updates the view without the styles', async () => {
  const { kept, component } = await edited('/src/view.tsx', () => {});
  assert.deepEqual(kept, [component]);
});

test('an edit that adds a class updates the styles too', async () => {
  const { kept, component, view } = await edited('/src/view.tsx', classes => classes.add('grid'));
  assert.deepEqual(kept, [component, view]);
});

test('a changed stylesheet always updates the styles', async () => {
  const { kept } = await edited('/src/theme.css', () => {});
  assert.equal(kept.length, 2);
});

test('Tailwind skips canvases, meta.json and saved data, which are saved as someone works, and still reads the code', () => {
  const stylesheet = fileURLToPath(new URL('../../app/styles.css', import.meta.url));
  const { code } = plugin().transform.call(
    { addWatchFile() {}, error: assert.fail },
    '/* @studio:data-files */',
    stylesheet,
  );
  const skipped = [...code.matchAll(/@source not "[^"]*\/prototypes\/\*\*\/([^"]+)"/g)].map(match => match[1]);
  // A studio's own modules can keep artifacts as JSON too, so there may be more than these.
  for (const data of ['*.excalidraw', '_*/**/*.html', '_*/**/*.json', 'meta.json'])
    assert.ok(skipped.includes(data), data);
  assert.ok(!skipped.some(data => /\.(tsx?|css)$/.test(data)));
});

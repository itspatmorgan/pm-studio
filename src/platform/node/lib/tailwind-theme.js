// System declarations are inventories. Tailwind supplies syntax, never undeclared theme tokens.
import postcss from 'postcss';
import selectorParser from 'postcss-selector-parser';
const semantic =
  /^(?:background|foreground|card(?:-foreground)?|popover(?:-foreground)?|primary(?:-foreground)?|secondary(?:-foreground)?|muted(?:-foreground)?|accent(?:-foreground)?|destructive|border|input|ring|chart-\d+|sidebar(?:-[\w-]+)?)$/;
const themeName =
  /^--(?:color|font|text|tracking|leading|radius|shadow|inset-shadow|drop-shadow|spacing|container|breakpoint|animate|ease|blur|perspective|aspect|default|percentage|animation|max-width)(?:-|$)/;
export function themeInventory(code, themeClass) {
  const base = new Map();
  const modes = new Map();
  const tree = postcss.parse(code);
  tree.walkRules(rule => {
    if (rule.parent?.type !== 'root') return;
    const selectors = rule.selector.split(',').map(s => s.trim());
    if (selectors.includes(`.${themeClass}`))
      for (const d of rule.nodes ?? []) if (d.type === 'decl' && d.prop.startsWith('--')) base.set(d.prop, d.value);
    if (selectors.includes(`.${themeClass}[data-color-mode="dark"]`))
      for (const d of rule.nodes ?? []) if (d.type === 'decl' && d.prop.startsWith('--')) modes.set(d.prop, d.value);
  });
  return { base, modes };
}
export function tailwindThemeProblems(code, { file, themeClass, styling }) {
  if (styling !== 'tailwind') return [];
  const { base, modes } = themeInventory(code, themeClass);
  const problems = [];
  for (const [name, value] of [...base, ...modes]) {
    if (!base.has(name))
      problems.push(`${file}: ${name} is only declared in dark mode; declare its base value on .${themeClass}.`);
    if (/^(inherit|unset|revert|revert-layer)$/.test(value))
      problems.push(`${file}: ${name} cannot inherit a theme token from outside the system.`);
    for (const match of value.matchAll(/var\(\s*(--[\w-]+)/g)) {
      if (!match[1].startsWith('--tw-') && (match[1] === name || !base.has(match[1])))
        problems.push(`${file}: ${name} references ${match[1]} without an independent declaration on .${themeClass}.`);
    }
  }
  return problems;
}
export function utilityTokens(base) {
  const tokens = new Map();
  for (const [name, value] of base) {
    if (semantic.test(name.slice(2))) tokens.set(`--color-${name.slice(2)}`, { ref: name, value });
    else if (themeName.test(name)) {
      // Upstream @theme aliases must keep the canonical semantic dependency.
      // Otherwise an imported system can make utilities in every other system
      // depend on an alias they intentionally do not declare.
      const alias = value.match(/^var\((--[\w-]+)\)$/)?.[1];
      if (alias && semantic.test(alias.slice(2)) && name === `--color-${alias.slice(2)}` && base.has(alias)) {
        tokens.set(name, { ref: alias, value: base.get(alias) });
      } else tokens.set(name, { ref: name, value });
    }
  }
  return tokens;
}
export function themeAdapter(systems) {
  const tokens = new Map();
  for (const system of systems)
    if (system.styling === 'tailwind')
      for (const [name, entry] of utilityTokens(system.inventory.base)) {
        if (/^--(?:breakpoint|container)-/.test(name) && tokens.has(name) && tokens.get(name).value !== entry.value)
          throw new Error(
            `${name} has different query thresholds across systems. Use unique names or scoped CSS queries.`,
          );
        tokens.set(name, entry);
      }
  const compile = [...tokens].filter(([n]) => /^--(?:breakpoint|container)-/.test(n));
  const runtime = [...tokens].filter(([n]) => !/^--(?:breakpoint|container)-/.test(n));
  return `@theme {\n  --*: initial;\n${compile.map(([n, e]) => `  ${n}: ${e.value};`).join('\n')}\n}\n@theme inline {\n${runtime.map(([n, e]) => `  ${n}: var(${e.ref});`).join('\n')}\n  --default-font-family: var(--font-sans);\n  --default-mono-font-family: var(--font-mono);\n}\n`;
}
// Tailwind implements rounded-full as a built-in literal. Make that named visual
// choice obey the inventory contract just like other radius utilities.
const ROUNDED_FULL = /(?:^|:)rounded(?:-[a-z]{1,2})?-full$/;
const obeyFull = d => {
  if (/^border-.*radius$/.test(d.prop)) d.value = 'var(--radius-full)';
};
export function inventoryLiterals(rule) {
  if (selectorFacts(rule.selector).full) rule.walkDecls(obeyFull);
}
// CSS scopes stop utility selectors at other system boundaries, including nested embeds.
// Token resets separately stop custom-property inheritance; scopes alone do not do that.
export function scopeThemeUtilities(code, systems) {
  const tree = postcss.parse(code);
  scopeUtilities(tree, systems);
  return tree.toString();
}
// What a utility's selector says, which is the same for every system. The styles are rebuilt as someone works, with
// nearly the same selectors each time, so each is read once.
const read = new Map();
function selectorFacts(selector) {
  let facts = read.get(selector);
  if (!facts) {
    const tree = selectorParser().astSync(selector);
    const variants = new Set();
    let full = false;
    tree.walkClasses(c => {
      if (ROUNDED_FULL.test(c.value)) full = true;
      for (const part of c.value.split(':').slice(0, -1)) variants.add(`--breakpoint-${part}`);
    });
    // An implicit @scope selector starts below the root. Include :scope explicitly so frame utilities also apply on the
    // theme boundary itself.
    const selectors = tree.nodes.map(n => n.toString());
    const withRoot = [...selectors, ...selectors.map(s => `:scope:is(${s})`)].join(', ');
    facts = { variants: [...variants], full, withRoot };
    read.set(selector, facts);
  }
  return facts;
}
/** scopeThemeUtilities on a parsed stylesheet, in place. */
export function scopeUtilities(tree, systems) {
  // Custom-styled prototypes are a boundary without a registered system inventory.
  systems = [
    ...systems,
    {
      role: 'prototype',
      styling: 'custom',
      themeClass: 'prototype-unstyled',
      inventory: { base: new Map(), modes: new Map() },
    },
  ];
  // Vite asks each rule which file it came from.
  const { source } = tree;
  const known = new Set([
    '--radius-full',
    '--default-font-family',
    '--default-mono-font-family',
    ...systems.flatMap(s => [...s.inventory.base.keys()]),
  ]);
  const reset = postcss.atRule({ name: 'layer', params: 'theme', source });
  for (const s of systems) {
    const r = postcss.rule({ selector: `.${s.themeClass}`, source });
    for (const name of known) r.append(postcss.decl({ prop: name, value: 'initial', source }));
    for (const name of [
      'font-family',
      'font-size',
      'font-weight',
      'font-style',
      'line-height',
      'letter-spacing',
      'color',
    ])
      r.append(postcss.decl({ prop: name, value: 'initial', source }));
    reset.append(r);
  }
  tree.append(reset);
  tree.walkAtRules('layer', layer => {
    if (layer.params !== 'utilities' || !layer.nodes) return;
    const original = [...layer.nodes];
    layer.removeAll();
    // The tokens each rule needs from a system's inventory, read once for all of them.
    const needs = new Map();
    const prepare = node => {
      if (node.type === 'rule') {
        const { variants, full, withRoot } = selectorFacts(node.selector);
        const names = new Set(variants.filter(name => known.has(name)));
        node.walkDecls(d => {
          if (full) obeyFull(d);
          if (d.value.includes('var('))
            for (const m of d.value.matchAll(/var\(\s*(--[\w-]+)/g)) if (known.has(m[1])) names.add(m[1]);
        });
        node.selector = withRoot;
        needs.set(node, [...names]);
      } else if (node.nodes) node.nodes.forEach(prepare);
    };
    original.forEach(prepare);
    for (const s of systems) {
      const others = systems
        .filter(o => o.themeClass !== s.themeClass)
        .map(o => `.${o.themeClass}`)
        .join(', ');
      const roots = s.role === 'platform' ? `:root, .${s.themeClass}` : `.${s.themeClass}`;
      const scope = postcss.atRule({ name: 'scope', params: `(${roots})${others ? ` to (${others})` : ''}`, source });
      // A copy of the node with only what this system can use, or null when that's nothing.
      const usable = node => {
        const names = needs.get(node);
        if (names)
          return (s.styling === 'tailwind' || !names.length) && names.every(n => s.inventory.base.has(n))
            ? node.clone()
            : null;
        if (!node.nodes) return node.clone();
        const nodes = node.nodes.map(usable).filter(Boolean);
        if (!nodes.length) return null;
        const copy = node.clone({ nodes: [] });
        copy.append(nodes);
        return copy;
      };
      for (const node of original) {
        const copy = usable(node);
        if (copy) scope.append(copy);
      }
      if (scope.nodes?.length) layer.append(scope);
    }
  });
}

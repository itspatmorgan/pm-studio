// Reading and setting what a version lets someone adjust (lib/adjust.ts), in its own file. They're written as literals, so the
// file is read, never run, and only the values change: the rest stays as its author wrote it.
import ts from 'typescript';
import type { Adjust, Setting } from '../lib/adjust.ts';

const nameOf = (property: ts.ObjectLiteralElementLike) =>
  ts.isPropertyAssignment(property) && (ts.isIdentifier(property.name) || ts.isStringLiteral(property.name))
    ? property.name.text
    : undefined;

function literal(node: ts.Expression): unknown {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isNumericLiteral(node)) return Number(node.text);
  if (
    ts.isPrefixUnaryExpression(node) &&
    node.operator === ts.SyntaxKind.MinusToken &&
    ts.isNumericLiteral(node.operand)
  )
    return -Number(node.operand.text);
  if (ts.isObjectLiteralExpression(node))
    return Object.fromEntries(
      node.properties.map(property => {
        const name = nameOf(property);
        if (name === undefined) throw new Error(NOT_LITERAL);
        return [name, literal((property as ts.PropertyAssignment).initializer)];
      }),
    );
  throw new Error(NOT_LITERAL);
}
const NOT_LITERAL = 'writes `adjust` with something other than plain numbers, words and objects.';

// The object `adjust` is given in the file's defineVisual({ … }).
function adjustIn(source: string): ts.ObjectLiteralExpression | undefined {
  // Most versions have none, and needn't be parsed to know it.
  if (!/\badjust\s*:/.test(source)) return undefined;
  const file = ts.createSourceFile('version.tsx', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  let found: ts.ObjectLiteralExpression | undefined;
  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'defineVisual') {
      const [meta] = node.arguments;
      const property =
        meta && ts.isObjectLiteralExpression(meta) && meta.properties.find(each => nameOf(each) === 'adjust');
      if (!property) return;
      const { initializer } = property as ts.PropertyAssignment;
      if (!ts.isObjectLiteralExpression(initializer)) throw new Error(NOT_LITERAL);
      found = initializer;
    } else ts.forEachChild(node, visit);
  };
  visit(file);
  return found;
}

/** What's wrong with an adjustment as it's declared or set, or undefined when it's fine. */
function problem(adjustment: Adjust[string]): string | undefined {
  const { group, label, value } = adjustment;
  if (typeof group !== 'string' || !group || typeof label !== 'string' || !label) return 'needs a group and a label.';
  if ('options' in adjustment)
    return typeof value === 'string' && Object.hasOwn(adjustment.options, value)
      ? undefined
      : 'needs a value that is one of its options.';
  const { min, max, step } = adjustment;
  if (![value, min, max, step].every(Number.isFinite) || !(min < max) || !(step > 0))
    return 'needs a value, a min, a larger max and a step.';
  return Number(value) >= min && Number(value) <= max ? undefined : `needs a value from ${min} to ${max}.`;
}

/** What a version lets someone adjust, or undefined when that's nothing. Throws when it can't be read. */
export function readAdjust(source: string): Adjust | undefined {
  const node = adjustIn(source);
  if (!node?.properties.length) return undefined;
  const adjust = literal(node) as Adjust;
  for (const [name, adjustment] of Object.entries(adjust)) {
    const wrong = typeof adjustment === 'object' ? problem(adjustment) : 'isn’t an adjustment.';
    if (wrong) throw new Error(`has an adjustment, ${name}, that ${wrong}`);
  }
  return adjust;
}

const written = (value: number | string) =>
  typeof value === 'number' ? String(value) : `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;

/** The file with its adjustments set. Throws on a name it doesn't have, or a value that adjustment can't take. */
export function withAdjusted(source: string, setting: Setting): string {
  const adjust = readAdjust(source);
  const node = adjustIn(source);
  const edits = Object.entries(setting).map(([name, value]) => {
    const adjustment = adjust && Object.hasOwn(adjust, name) ? adjust[name]! : undefined;
    const property = node?.properties.find(each => nameOf(each) === name) as ts.PropertyAssignment | undefined;
    if (!adjustment || !property) throw new Error(`This version has no adjustment called ${name}.`);
    const wrong = problem({ ...adjustment, value } as Adjust[string]);
    if (wrong) throw new Error(`${adjustment.label} ${wrong}`);
    const at = (property.initializer as ts.ObjectLiteralExpression).properties.find(
      each => nameOf(each) === 'value',
    ) as ts.PropertyAssignment;
    return { start: at.initializer.getStart(), end: at.initializer.getEnd(), text: written(value) };
  });
  return edits
    .sort((a, b) => b.start - a.start)
    .reduce((text, edit) => text.slice(0, edit.start) + edit.text + text.slice(edit.end), source);
}

// Where shared platform code still names Prototypes: a string, template or pattern that says "prototypes" as a path or
// address part ('prototypes', 'src/prototypes', '/prototypes/…'). Item types (ItemType in core/modules/index.ts) are
// meant to carry everything an item section needs, so shared code shouldn't single out one section by name. Only the
// Prototypes module and core/roots.ts (where the names live) may. The rest are counted file by file in
// core/modules/prototype-literals.json, which pnpm check holds as a ratchet: a file may not name Prototypes more often
// than it is listed for, and a listed count that has come down must be lowered, so the list only shrinks. Comments
// don't count; tests and fixtures don't either.
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { sourceFiles } from './imports.js';

export const LITERALS_FILE = 'src/platform/core/modules/prototype-literals.json';
const PART = /(^|[/\\'"`])prototypes($|[/\\'"`$?])/;
const ALLOWED = [
  /^src\/platform\/modules\/prototypes\//,
  /^src\/platform\/core\/roots\.ts$/,
  /^src\/platform\/node\/lib\/prototype-literals\.js$/,
];
const SKIPPED = [/\.(?:test|integration\.test)\.[cm]?[jt]sx?$/, /\/fixtures\//, /\/templates\//];

// Whether a string is a module specifier (an import, an export's source, a dynamic import or require): those name the
// Prototypes module's files, not its section, and the boundary checks govern them.
const specifier = node => {
  const parent = node.parent;
  if (!parent) return false;
  if ((ts.isImportDeclaration(parent) || ts.isExportDeclaration(parent)) && parent.moduleSpecifier === node)
    return true;
  if (ts.isLiteralTypeNode(parent) && ts.isImportTypeNode(parent.parent)) return true;
  return (
    ts.isCallExpression(parent) &&
    (parent.expression.kind === ts.SyntaxKind.ImportKeyword ||
      (ts.isIdentifier(parent.expression) && parent.expression.text === 'require'))
  );
};

// How many literals in a file's source name Prototypes.
export function prototypeLiterals(source, file = 'file.ts') {
  const kind = /\.[cm]?jsx?$/.test(file) ? ts.ScriptKind.JSX : ts.ScriptKind.TSX;
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, kind);
  let count = 0;
  const visit = node => {
    const text =
      ts.isStringLiteralLike(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)
        ? node.text
        : ts.isRegularExpressionLiteral(node)
          ? node.text
          : null;
    if (text !== null && !specifier(node) && (text === 'prototypes' || PART.test(text))) count++;
    ts.forEachChild(node, visit);
  };
  visit(tree);
  return count;
}

// Every shared platform file that names Prototypes, with how many times, by repository path.
export function findPrototypeLiterals(root) {
  const found = {};
  for (const file of sourceFiles(path.join(root, 'src', 'platform'))) {
    const rel = path.relative(root, file).split(path.sep).join('/');
    if (ALLOWED.some(re => re.test(rel)) || SKIPPED.some(re => re.test(rel))) continue;
    const count = prototypeLiterals(fs.readFileSync(file, 'utf8'), rel);
    if (count) found[rel] = count;
  }
  return Object.fromEntries(Object.entries(found).sort(([a], [b]) => a.localeCompare(b)));
}

// What is wrong with what was found against the declared list, each as a sentence that says what to do.
export function prototypeLiteralProblems(found, declared) {
  const problems = [];
  for (const [file, count] of Object.entries(found)) {
    const allowed = declared[file] ?? 0;
    if (count > allowed)
      problems.push(
        `${file} names Prototypes in ${count} string${count === 1 ? '' : 's'} (${allowed} allowed). Shared code reads an item's section from its item type (itemTypeOf, itemSectionKey) or core/roots.ts instead of naming Prototypes.`,
      );
  }
  for (const [file, allowed] of Object.entries(declared)) {
    const count = found[file] ?? 0;
    if (count < allowed)
      problems.push(
        `${file} now names Prototypes ${count} time${count === 1 ? '' : 's'}: lower it in ${LITERALS_FILE} so the list shrinks with it.`,
      );
  }
  return problems;
}

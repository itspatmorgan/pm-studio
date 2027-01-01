// One parser/resolver for dependency checks and safe module removal.
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { moduleDirOf } from './module-folders.js';

export const inside = (file, dir) => file === dir || file.startsWith(dir + path.sep);
export const realFile = file => {
  try {
    return fs.realpathSync(file);
  } catch {
    return path.resolve(file);
  }
};

/** `answer`, asked once for each key until `forget` is called. Only for a caller whose files hold still, such as a build. */
export function remembered(answer, keyOf = file => file) {
  const known = new Map();
  const ask = (...args) => {
    const key = keyOf(...args);
    if (!known.has(key)) known.set(key, answer(...args));
    return known.get(key);
  };
  return Object.assign(ask, { forget: () => known.clear() });
}

// Each file's imports, parsed again only when its text changes: a check, and the graphs it follows, pass through the same
// files many times.
const lastRead = new Map();
export function importsOf(code, file = 'source.tsx') {
  const last = lastRead.get(file);
  if (last?.code === code) return last.imports;
  const imports = parseImports(code, file);
  lastRead.set(file, { code, imports });
  return imports;
}

function parseImports(code, file) {
  const tree = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true);
  const imports = [];
  const add = (node, typeOnly = false) =>
    imports.push({ source: ts.isStringLiteralLike(node) ? node.text : null, typeOnly });
  const visit = node => {
    if (ts.isImportDeclaration(node)) {
      const c = node.importClause;
      const named = c?.namedBindings;
      add(
        node.moduleSpecifier,
        Boolean(
          c?.isTypeOnly ||
            (c &&
              !c.name &&
              named &&
              ts.isNamedImports(named) &&
              named.elements.length &&
              named.elements.every(e => e.isTypeOnly)),
        ),
      );
    } else if (ts.isExportDeclaration(node) && node.moduleSpecifier) {
      add(
        node.moduleSpecifier,
        node.isTypeOnly ||
          Boolean(
            node.exportClause &&
              ts.isNamedExports(node.exportClause) &&
              node.exportClause.elements.length &&
              node.exportClause.elements.every(e => e.isTypeOnly),
          ),
      );
    } else if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) {
      add(node.argument.literal, true);
    } else if (
      ts.isImportEqualsDeclaration(node) &&
      ts.isExternalModuleReference(node.moduleReference) &&
      node.moduleReference.expression
    ) {
      add(node.moduleReference.expression, node.isTypeOnly);
    } else if (
      ts.isCallExpression(node) &&
      (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
        (ts.isIdentifier(node.expression) && node.expression.text === 'require')) &&
      node.arguments[0]
    ) {
      add(node.arguments[0]);
    }
    ts.forEachChild(node, visit);
  };
  visit(tree);
  return imports;
}

export function dependencyResolver(root) {
  // Read when a first import needs it. Only the options matter here, so TypeScript isn't asked to list the files too.
  let compiler;
  const compilerOf = () => {
    if (compiler) return compiler;
    const { config } = ts.readConfigFile(path.join(root, 'tsconfig.app.json'), ts.sys.readFile);
    const { options } = ts.parseJsonConfigFileContent({ ...config, files: [], include: [] }, ts.sys, root);
    return (compiler = { options, cache: ts.createModuleResolutionCache(root, s => s, options) });
  };
  return (source, importer) => {
    if (!source) return null;
    const clean = source.split('?')[0];
    let local;
    if (clean.startsWith('@/')) local = path.join(root, 'src', clean.slice(2));
    else if (clean.startsWith('@module/')) local = path.join(root, moduleDirOf(root, clean.slice(8)), 'lib/index');
    else if (clean.startsWith('/')) local = inside(clean, root) ? clean : path.join(root, 'src', clean.slice(1));
    else if (clean.startsWith('.')) local = path.resolve(path.dirname(importer), clean);
    if (local) {
      for (const candidate of [
        local,
        ...['.ts', '.tsx', '.js', '.jsx', '.json', '.css', '/index.ts', '/index.tsx', '/index.js'].map(
          ext => local + ext,
        ),
      ]) {
        if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return realFile(candidate);
      }
    }
    const { options, cache } = compilerOf();
    const resolved = ts.resolveModuleName(clean, importer, options, ts.sys, cache).resolvedModule?.resolvedFileName;
    return resolved ? realFile(resolved) : local ? path.resolve(local) : null;
  };
}

export function* sourceFiles(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* sourceFiles(file);
    else if (/\.(?:[cm]?[jt]sx?)$/.test(entry.name)) yield file;
  }
}

export function moduleConsumers(studioRoot, id) {
  // Resolved imports are real paths, so the folders they are compared with must be too.
  const root = realFile(studioRoot);
  const dir = path.join(root, moduleDirOf(root, id));
  const resolve = dependencyResolver(root);
  return [...sourceFiles(path.join(root, 'src')), path.join(root, 'vite.config.ts')]
    .filter(file => {
      if (inside(file, dir) || !fs.existsSync(file)) return false;
      const code = fs.readFileSync(file, 'utf8');
      // An import of the module names its folder, and few files do, so the rest needn't be parsed.
      if (!code.includes(path.basename(dir))) return false;
      return importsOf(code, file).some(({ source }) => {
        const target = resolve(source, file);
        return target && inside(target, dir);
      });
    })
    .map(file => path.relative(root, file));
}

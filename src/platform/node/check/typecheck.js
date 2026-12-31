// Retained prototypes with deleted systems are source for a rebuild, not runnable application entries.
import ts from 'typescript';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { unavailablePrototypeRoots } from '../lib/system-lifecycle.js';
const root = process.cwd();
const unavailable = unavailablePrototypeRoots(root);
const config = ts.readConfigFile(path.join(root, 'tsconfig.app.json'), ts.sys.readFile);
const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, root);
const files = parsed.fileNames.filter(file => !unavailable.some(dir => file.startsWith(dir + path.sep)));
// What the last run found is kept (tsBuildInfoFile, in node_modules), so this one checks again only what a change reaches.
const program = ts.createIncrementalProgram({ rootNames: files, options: { ...parsed.options, incremental: true } });
const diagnostics = [
  ...parsed.errors,
  ...program.getConfigFileParsingDiagnostics(),
  ...program.getOptionsDiagnostics(),
  ...program.getSyntacticDiagnostics(),
  ...program.getGlobalDiagnostics(),
  ...program.getSemanticDiagnostics(),
];
program.emit();
if (diagnostics.length) {
  console.error(
    ts.formatDiagnosticsWithColorAndContext(diagnostics, {
      getCanonicalFileName: file => file,
      getCurrentDirectory: () => root,
      getNewLine: () => '\n',
    }),
  );
  process.exit(1);
}
// Node-run tooling (nodenext resolution), then tests under the app settings plus Node types.
// The app config excludes src/**/*.test.ts: its types are Vite's, so node:test and node:assert do not resolve there.
for (const project of ['tsconfig.node.json', 'tsconfig.test.json'])
  execFileSync(process.execPath, [path.join(root, 'node_modules/typescript/bin/tsc'), '-p', project, '--incremental'], {
    stdio: 'inherit',
  });

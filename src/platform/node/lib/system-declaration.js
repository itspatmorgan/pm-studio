import { readDeclaration } from '../../core/declarations.ts';

/** A system's declaration (its system.ts), read without running it. Its type is what one should hold: systemProblems says
 * what's wrong with one that doesn't, so check what this request relies on.
 * @type {(source: string) => { value: import('../../modules/systems/spec.ts').SystemSpec } | { error: string }} */
export const readSystemDeclaration = source =>
  /** @type {{ value: import('../../modules/systems/spec.ts').SystemSpec } | { error: string }} */ (
    readDeclaration(source)
  );

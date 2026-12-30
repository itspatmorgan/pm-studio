import crypto from 'node:crypto';
import { withDeclared } from '../declaration.ts';

/** A fingerprint of what a version draws: its source without its type, its note, and whether it's current or live, which say what it's
 * for and where it stands, not what it looks like. A saved export whose fingerprint differs was drawn from an older drawing.
 * Components the version imports from elsewhere in the prototype aren't part of it. */
export const drawingHash = (source: string) =>
  crypto
    .createHash('sha256')
    .update(
      (['current', 'live', 'note', 'type'] as const).reduce((each, key) => withDeclared(each, key, undefined), source),
    )
    .digest('hex');

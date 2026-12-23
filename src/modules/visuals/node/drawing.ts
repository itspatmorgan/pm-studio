import crypto from 'node:crypto';
import { withDeclared } from '../declaration.ts';

/** A fingerprint of what a version draws: its source without its status, published day, direction and type, which say where it stands,
 * when it went live, what comes next and what it's for, not what it looks like. A saved export whose fingerprint differs was drawn from an older drawing.
 * Components the version imports from elsewhere in the project aren't part of it. */
export const drawingHash = (source: string) =>
  crypto
    .createHash('sha256')
    .update((['status', 'published', 'direction', 'type'] as const).reduce((each, key) => withDeclared(each, key, undefined), source))
    .digest('hex');

import crypto from 'node:crypto';
import { withDeclared } from '../declaration.ts';

/** A fingerprint of what a version draws: its source without its status and direction, which say where it stands and
 * what comes next, not what it looks like. A saved export whose fingerprint differs was drawn from an older drawing.
 * Components the version imports from elsewhere in the project aren't part of it. */
export const drawingHash = (source: string) =>
  crypto
    .createHash('sha256')
    .update(withDeclared(withDeclared(source, 'status', undefined), 'direction', undefined))
    .digest('hex');

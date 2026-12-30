// Two edits of one document, brought together: what someone typed, and what changed in the file since they last read or
// saved it (an agent's edit, usually).
import { presentableDiff } from '@codemirror/merge';

export type TextChange = { from: number; to: number; insert: string };

/** What to change in `mine` so it also has what changed from `base` to `theirs`. Where both changed the same words, mine
 * stay, and `kept` counts those places. */
export function mergeText(base: string, mine: string, theirs: string): { changes: TextChange[]; kept: number } {
  const ours = presentableDiff(base, mine);
  const changes: TextChange[] = [];
  let kept = 0;
  for (const change of presentableDiff(base, theirs)) {
    const insert = theirs.slice(change.fromB, change.toB);
    // Changes that only meet, such as two paragraphs edited side by side, are separate. Two insertions at one spot aren't.
    const clash = ours.find(own =>
      change.fromA === change.toA || own.fromA === own.toA
        ? own.fromA <= change.toA && change.fromA <= own.toA
        : own.fromA < change.toA && change.fromA < own.toA,
    );
    if (clash) {
      const same =
        clash.fromA === change.fromA && clash.toA === change.toA && mine.slice(clash.fromB, clash.toB) === insert;
      if (!same) kept++;
      continue;
    }
    const before = ours.filter(own => own.toA <= change.fromA).at(-1);
    const shift = before ? before.toB - before.toA : 0;
    changes.push({ from: change.fromA + shift, to: change.toA + shift, insert });
  }
  return { changes, kept };
}

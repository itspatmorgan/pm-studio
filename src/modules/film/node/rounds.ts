// What each round of a film was made from: rounds.json, beside its script and in Git with it. The studio shows a small copy; this
// says which stage it is, which script made it, what its full-size cut is called in the cutting room and what was said about it.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { takesOf } from '../edit.ts';
import { scriptsOf } from './scripts.ts';

export type Stage = 'storyboard' | 'rough cut' | 'final cut';
export type Round = {
  stage: Stage;
  shape: string;
  /** Which film of a set it is, by its edit's name, such as 03-wall. */
  of?: string;
  /** The script's fingerprint when it was made (scriptHash). */
  script: string;
  /** The full-size cut's file in the film's renders/, for a final cut. */
  cut?: string;
  /** The gist of what they said about it, which the round after answers. */
  note?: string;
};
/** By its film's name and version, such as hero-v03. */
export type Rounds = Record<string, Round>;

const FILE = 'rounds.json';

export function readRounds(dir: string): Rounds {
  const file = path.join(dir, FILE);
  return fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, 'utf8')) as Rounds) : {};
}

export function recordRound(dir: string, name: string, round: Round) {
  const rounds = { ...readRounds(dir), [name]: round };
  const inOrder = Object.fromEntries(Object.entries(rounds).sort(([a], [b]) => a.localeCompare(b)));
  fs.writeFileSync(path.join(dir, FILE), `${JSON.stringify(inOrder, null, 2)}\n`);
}

/** A film's rounds, the newest first. */
export const roundsOf = (rounds: Rounds, film: string) =>
  Object.entries(rounds)
    .flatMap(([name, round]) => {
      const version = name.startsWith(`${film}-`) && /^v\d+$/.exec(name.slice(film.length + 1))?.[0];
      return version ? [{ version, ...round }] : [];
    })
    .sort((a, b) => Number(b.version.slice(1)) - Number(a.version.slice(1)));

/** The version after a film's newest, such as v04. */
export const versionAfter = (newest?: string) => `v${String(Number(newest?.slice(1) ?? 0) + 1).padStart(2, '0')}`;

/** A fingerprint of everything one edit is made from, by its folder in the film's (`wide`, or `03-wall/wide`): the edit, its takes and what they import. */
export function scriptHash(dir: string, at: string) {
  const edit = path.join(dir, at);
  const its = fs.readdirSync(edit, { recursive: true, encoding: 'utf8' }).map(f => path.join(edit, f)).filter(f => fs.statSync(f).isFile());
  const takes = takesOf(fs.readFileSync(path.join(edit, 'index.html'), 'utf8')).flatMap(take => scriptsOf(path.join(dir, `${take}.take.ts`)));
  const hash = createHash('sha256');
  for (const file of [...new Set([...its, ...takes])].sort()) hash.update(`${path.relative(dir, file)}\0`).update(fs.readFileSync(file)).update('\0');
  return hash.digest('hex');
}

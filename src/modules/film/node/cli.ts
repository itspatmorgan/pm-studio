// pnpm film: makes a video a stage at a time (make.ts), or films one take (take.ts).
import { makeFilm } from './make.ts';
import { filmTake } from './take.ts';

const args = process.argv.slice(2);
(args.some(arg => arg.endsWith('.take.ts')) ? filmTake(args) : makeFilm(args)).catch(error => {
  console.error((error as Error).message);
  process.exitCode = 1;
});

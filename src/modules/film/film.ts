// What a take is written with. The take imports Film, never the other way round, so running the file films it.
import { run } from './node/cli.ts';
import type { Take } from './take.ts';

/** Films the take when its file is the one being run. Imported by another take, it's only its settings. */
export function defineTake(file: { main: boolean; filename: string }, take: Take): Take {
  if (file.main)
    run(take, file.filename).catch(error => {
      console.error((error as Error).message);
      process.exit(1);
    });
  return take;
}

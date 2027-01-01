// A part of the manifest that's kept between builds, with what working it out printed, so a build that reuses it reports
// the same problems as one that doesn't.
const LEVELS = ['log', 'warn', 'error'] as const;
export type Out = Record<(typeof LEVELS)[number], (message: string) => void>;
type Worked<T> = { value: T; errors: number };
export type Recorded<T> = Worked<T> & { messages: [keyof Out, string][] };

/** Works a part out, keeping what it prints instead of printing it. `errors` is how many problems it has. */
export function record<T>(work: (out: Out) => Worked<T>): Recorded<T> {
  const messages: Recorded<T>['messages'] = [];
  const out = Object.fromEntries(
    LEVELS.map(level => [level, (message: string) => void messages.push([level, message])]),
  ) as Out;
  return { ...work(out), messages };
}

/** Prints what a part said when it was worked out. */
export function replay({ messages }: Recorded<unknown>, out: Out): void {
  for (const [level, message] of messages) out[level](message);
}

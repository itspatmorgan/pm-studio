// The parts of an edit someone sets by hand: `dials.json`, beside its index.html. The edit's script reads them from `dials`, and an
// attribute takes one by name, as in data-duration="{length}". Plain text in, plain text out.

/** What a dial is called, what turning it does in a sentence, and the group it's shown in when there are many. */
type Named = { label: string; about?: string; group?: string };
/** When something happens and how long it takes, in seconds, somewhere between `from` and `until`. */
export type Stretch = Named & { at: number; for: number; from: number; until: number };
/** A number between two others. */
export type Amount = Named & { value: number; min: number; max: number; step: number; unit?: string };
export type Dials = Record<string, Stretch | Amount>;

export const isStretch = (dial: Stretch | Amount): dial is Stretch => 'for' in dial;

/** How an edit is set, without what each dial is. Its script reads this: `dials.pull.at`, `dials.pull.for`, `dials.length`. */
export type Setting = Record<string, number | { at: number; for: number }>;
export const settingOf = (dials: Dials): Setting => Object.fromEntries(Object.entries(dials).map(([name, dial]) => [name, isStretch(dial) ? { at: dial.at, for: dial.for } : dial.value]));

export function withDials(html: string, dials: Dials): string {
  const set = html.replace(/="[^"]*\{[a-z]\w*\}[^"]*"/gi, text =>
    text.replace(/\{([a-z]\w*)\}/gi, (whole, name: string) => {
      const dial = dials[name];
      if (!dial || isStretch(dial)) throw new Error(`The edit asks for ${whole}, which isn’t a number in its dials.json.`);
      return String(dial.value);
    }),
  );
  const script = `<script>window.dials = ${JSON.stringify(settingOf(dials)).replaceAll('<', '\\u003c')}</script>`;
  return set.replace(/<head\b[^>]*>/, head => `${head}${script}`);
}

/** The dials, set another way. One the setting doesn't mention stays as it is. */
export const setTo = (dials: Dials, set: Setting): Dials =>
  Object.fromEntries(
    Object.entries(dials).map(([name, dial]) => {
      const to = set[name];
      if (isStretch(dial)) return [name, typeof to === 'object' ? { ...dial, at: to.at, for: to.for } : dial];
      return [name, typeof to === 'number' ? { ...dial, value: to } : dial];
    }),
  );
export const sameSetting = (a: Setting, b: Setting) => Object.keys(a).every(name => JSON.stringify(a[name]) === JSON.stringify(b[name]));

const SHORTEST = 0.1;
const round = (n: number) => Math.round(n * 100) / 100;
export type Part = 'start' | 'whole' | 'end';
/** Where a stretch goes when it, or either end of it, is moved by some seconds, kept inside where it may be. */
export function moved(dial: Stretch, part: Part, by: number) {
  const end = dial.at + dial.for;
  if (part === 'whole') return { at: round(Math.min(Math.max(dial.from, dial.at + by), dial.until - dial.for)), for: dial.for };
  if (part === 'end') return { at: dial.at, for: round(Math.min(Math.max(SHORTEST, dial.for + by), dial.until - dial.at)) };
  const at = round(Math.min(Math.max(dial.from, dial.at + by), end - SHORTEST));
  return { at, for: round(end - at) };
}

// The parts of an edit someone sets by hand: `dials.json`, beside its index.html. The edit's script reads them from `dials`, and an
// attribute takes one by name, as in data-duration="{length}". Plain text in, plain text out.

/** What a video is made of, in the words its page uses for them: what you see, how that changes, and what you hear. */
export const KINDS = ['Shots', 'Moves', 'Sounds'] as const;
export type Kind = (typeof KINDS)[number];
/** What a dial is called, and what turning it does in a sentence. */
type Named = { label: string; about?: string };
/** A move: when something happens and how long it takes, in seconds, somewhere between `from` and `until`. With `in`, its times are from the start of that shot, so it goes where the shot goes. */
export type Stretch = Named & { in?: string; at: number; for: number; from: number; until: number };
/** A number between two others, and which of a video's kinds of thing it sets. */
export type Amount = Named & { group: Kind; value: number; min: number; max: number; step: number; unit?: string };
export type Dials = Record<string, Stretch | Amount>;

export const isStretch = (dial: Stretch | Amount): dial is Stretch => 'for' in dial;

/** The dials as they're written, once each number says what it sets. */
export function parseDials(source: string): Dials {
  const dials = JSON.parse(source) as Dials;
  for (const [name, dial] of Object.entries(dials))
    if (!isStretch(dial) && !KINDS.includes(dial.group)) throw new Error(`“${name}” in dials.json needs a group: ${KINDS.join(', ')}.`);
  return dials;
}

/** How an edit is set, without what each dial is. Its script reads this: `dials.pull.at`, `dials.pull.for`, `dials.length`. */
export type Setting = Record<string, number | { at: number; for: number }>;
export const settingOf = (dials: Dials): Setting => Object.fromEntries(Object.entries(dials).map(([name, dial]) => [name, isStretch(dial) ? { at: dial.at, for: dial.for } : dial.value]));

const ASKED = /\{([a-z]\w*(?:[+-](?:[a-z]\w*|\d+(?:\.\d+)?))*)\}/gi;
/** What an attribute asks for: a number, a sum such as `{end-start}` or `{guitar+0.3}`, or a stretch, as the two seconds it runs between. */
function valueOf(whole: string, sum: string, dials: Dials, attribute: string): string {
  const only = dials[sum];
  if (only && isStretch(only) && attribute === 'data-view-over') return `${only.at} ${round(only.at + only.for)}`;
  let total = 0;
  for (const [, sign, name] of `+${sum}`.matchAll(/([+-])([\w.]+)/g)) {
    const dial = dials[name!];
    const value = /^\d/.test(name!) ? Number(name) : dial && !isStretch(dial) ? dial.value : Number.NaN;
    if (Number.isNaN(value)) throw new Error(`The edit asks for ${whole}, and ${name} isn’t a number in its dials.json.`);
    total += sign === '-' ? -value : value;
  }
  return String(Math.round(total * 1000) / 1000);
}

export function withDials(html: string, dials: Dials): string {
  const set = html.replace(/([\w-]+)="[^"]*\{[a-z][^"]*"/gi, (text, attribute: string) => text.replace(ASKED, (whole, sum: string) => valueOf(whole, sum, dials, attribute)));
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

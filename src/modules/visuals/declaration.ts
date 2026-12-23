// Reading and changing what a version declares in its own file: the object passed to defineVisual (lib/visual.ts).
// The build reads it (build.ts) and the module's route changes it (server.ts), as the view type reads and sets a view's
// /** @lofi */ marker. Only the plain fields are read here, written as literals: a format, the formats it's also drawn
// at, a visual type, a status, a direction, a still moment and a film's addresses. A change rewrites one field in place and leaves the rest of the file as its author wrote it.
// A storyboard's story (defineStory, lib/story.ts) is read the same way.
// Plain code with no imports, so Node and the browser share it.

const STRING = String.raw`'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"`;
const NUMBER = String.raw`\d+(?:\.\d+)?`;

export type Declaration = {
  format?: string;
  /** `alsoAt`, when the version declares it: a list of format literals. */
  alsoAt?: string[];
  type?: string;
  status?: string;
  direction?: string;
  still?: number;
  /** `film`, when the version declares it: an address for each format. */
  film?: Record<string, string>;
};

// Where the object passed to defineVisual( (or another definer) starts and ends, or null when the file has none.
function span(source: string, definer = 'defineVisual'): { open: number; close: number } | null {
  const call = new RegExp(String.raw`${definer}\(\s*\{`).exec(source);
  if (!call) return null;
  const open = call.index + call[0].length - 1;
  let depth = 0;
  let quote = '';
  for (let i = open; i < source.length; i++) {
    const c = source[i];
    if (quote) {
      if (c === '\\') i++;
      else if (c === quote) quote = '';
    } else if (c === "'" || c === '"' || c === '`') quote = c;
    else if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return { open, close: i };
  }
  return null;
}

const unquote = (literal: string) =>
  literal[0] === '"'
    ? (JSON.parse(literal) as string)
    : literal.slice(1, -1).replace(/\\(.)/g, (_, c: string) => (c === 'n' ? '\n' : c));

const quote = (text: string) => `'${text.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n')}'`;

// A field at the object's top level: `key: <literal>`, matched only where a key can start.
const field = (key: string, value: string) => new RegExp(String.raw`(^|[{,\s])${key}\s*:\s*(${value})`);

export function readDeclaration(source: string): Declaration | null {
  const at = span(source);
  if (!at) return null;
  const body = source.slice(at.open, at.close + 1);
  const text = (key: string) => {
    const match = field(key, STRING).exec(body);
    return match ? unquote(match[2]!) : undefined;
  };
  const still = field('still', NUMBER).exec(body)?.[2];
  const list = field('alsoAt', String.raw`\[[^\]]*\]`).exec(body)?.[2];
  const film = field('film', String.raw`\{[^}]*\}`).exec(body)?.[2];
  const pairs = film?.matchAll(new RegExp(String.raw`(?:([\w-]+)|'([^']+)'|"([^"]+)")\s*:\s*(${STRING})`, 'g'));
  return {
    format: text('format'),
    ...(list !== undefined && { alsoAt: [...list.matchAll(new RegExp(STRING, 'g'))].map(m => unquote(m[0])) }),
    type: text('type'),
    status: text('status'),
    direction: text('direction'),
    ...(still && { still: Number(still) }),
    ...(pairs && { film: Object.fromEntries([...pairs].map(m => [m[1] ?? m[2] ?? m[3]!, unquote(m[4]!)])) }),
  };
}

// The object passed to defineStory, or null when the file has none or it isn't plain literals. Its strings, keys and commas
// are rewritten as JSON's, so nothing in the file is run.
export function readStory(source: string): { title: string; line?: string; moments: { scene?: string; title: string; line?: string }[] } | null {
  const at = span(source, 'defineStory');
  if (!at) return null;
  const json = source
    .slice(at.open, at.close + 1)
    .replace(new RegExp(String.raw`(${STRING})|\/\/[^\n]*|\/\*[\s\S]*?\*\/|([A-Za-z_]\w*)(?=\s*:)|,(?=\s*[}\]])`, 'g'), (_, text?: string, key?: string) =>
      text ? JSON.stringify(unquote(text)) : key ? `"${key}"` : '',
    );
  try {
    const story = JSON.parse(json);
    const written = (value: unknown) => typeof value === 'string';
    const worded = (part: Record<string, unknown>) => written(part?.title) && (part.line === undefined || written(part.line));
    return worded(story) && Array.isArray(story.moments) && story.moments.every((m: Record<string, unknown>) => worded(m) && (m.scene === undefined || written(m.scene))) ? story : null;
  } catch {
    return null;
  }
}

// The file with one of its version's fields set to `value`, or taken out when `value` is undefined (a version back in the
// running, a direction cleared, its type left out of a drawing's fingerprint). Throws when the file declares no
// defineVisual to change.
export function withDeclared(source: string, key: 'status' | 'direction' | 'type', value: string | undefined): string {
  const at = span(source);
  if (!at) throw new Error('This version declares no defineVisual({ … }).');
  let body = source.slice(at.open, at.close + 1);
  const pattern = field(key, STRING);
  const multiline = body.includes('\n');
  if (pattern.test(body)) {
    body =
      value === undefined
        ? body.replace(new RegExp(String.raw`\s*\b${key}\s*:\s*(?:${STRING})\s*,?`), '')
        : body.replace(pattern, (_, lead: string) => `${lead}${key}: ${quote(value)}`);
  } else if (value !== undefined) {
    const inner = body.slice(1, -1).trimEnd();
    const comma = inner && !inner.endsWith(',') ? ',' : '';
    if (multiline) {
      const indent = /\n([ \t]+)\S/.exec(body)?.[1] ?? '  ';
      const closing = /\n([ \t]*)\}$/.exec(body)?.[1] ?? '';
      body = `{${inner}${comma}\n${indent}${key}: ${quote(value)},\n${closing}}`;
    } else body = `{${inner}${comma} ${key}: ${quote(value)} }`;
  }
  if (!multiline) body = body.replace(/,\s*\}$/, ' }').replace(/^\{\s*,?\s*/, '{ ');
  return source.slice(0, at.open) + body + source.slice(at.close + 1);
}

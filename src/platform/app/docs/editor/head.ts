// The top of a document: its frontmatter, and its title. The page shows the title and the description as fields of their
// own, above the words, as a reader sees them (src/platform/node/build/remark-title-from-heading.js decides the title).
import type { TextChange } from './mergeText.ts';

type Span = { from: number; to: number };
export type DocumentHead = {
  /** Where the head ends: everything before it is shown by the fields, not in the text. */
  to: number;
  title: string;
  description: string;
  /** What each is written as. A title can be in the frontmatter, in an opening heading, or in both. */
  yaml: { title?: Span; description?: Span };
  heading?: Span;
};

const plain = (text: string) => text.replace(/\\([\\`*_[\]#])/g, '$1').trim();

// A value as frontmatter writes it (src/platform/node/lib/frontmatter.js reads it the same way in a build).
function spoken(value: string) {
  if (/^".*"$/.test(value))
    try {
      return String(JSON.parse(value));
    } catch {
      return value.slice(1, -1);
    }
  return /^'.*'$/.test(value) ? value.slice(1, -1).replaceAll("''", "'") : value;
}

export function documentHead(text: string): DocumentHead {
  const matter = /^---[ \t]*\n([\s\S]*?)\n?---[ \t]*(?:\n|$)/.exec(text);
  const yaml: DocumentHead['yaml'] = {};
  const values: { title?: string; description?: string } = {};
  if (matter) {
    const start = matter[0].indexOf('\n') + 1;
    for (const key of ['title', 'description'] as const) {
      // Only a value on its own line: a block of text (`>` or `|`) is left as written.
      const line = new RegExp(`^${key}[ \\t]*:[ \\t]*(?![>|])(.*)$`, 'm').exec(matter[1]);
      if (!line) continue;
      yaml[key] = { from: start + line.index, to: start + line.index + line[0].length };
      values[key] = spoken(line[1]!.trim());
    }
  }
  const declared = values.title ?? '';
  let to = matter?.[0].length ?? 0;
  const opening = /^(?:[ \t]*\n)*(# +(.+?)[ \t]*(?:\n|$))/.exec(text.slice(to));
  let heading: Span | undefined;
  if (opening && (!declared || plain(opening[2]) === declared.trim())) {
    const from = to + opening[0].length - opening[1].length + opening[1].indexOf(opening[2]);
    heading = { from, to: from + opening[2].length };
    to += opening[0].length;
  }
  // The blank lines between the head and the words belong to the head, unless there are no words yet.
  const blank = /^(?:[ \t]*\n)+(?=[^\n])/.exec(text.slice(to));
  if (blank && text.slice(to).trim()) to += blank[0].length;
  return {
    to,
    title: declared || (heading ? plain(text.slice(heading.from, heading.to)) : ''),
    description: values.description ?? '',
    yaml,
    heading,
  };
}

/** The changes that give the document another title or description. */
export function withHead(head: DocumentHead, key: 'title' | 'description', value: string): TextChange[] {
  const words = value.replace(/\s+/g, ' ').trim();
  const changes: TextChange[] = [];
  const line = head.yaml[key];
  // A JSON string is a valid YAML string, so quotes and colons are safe; plain words are left plain.
  if (line)
    changes.push({
      ...line,
      insert: `${key}: ${/^[A-Za-z][\w ’'.,&()-]*$/.test(words) && !/^(?:true|false|null|yes|no|on|off)$/i.test(words) ? words : JSON.stringify(words)}`,
    });
  if (key === 'title' && head.heading)
    changes.push({ ...head.heading, insert: words.replace(/([\\`*_[\]])/g, '\\$1') });
  return changes;
}

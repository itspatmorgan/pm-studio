// A table's rows and cells as they're written in Markdown.
type Cell = { from: number; to: number; text: string };
type Row = { from: number; to: number; cells: Cell[] };
export type Table = { rows: Row[]; align: ('left' | 'center' | 'right' | '')[] };

/** A table's rows and cells, and where each cell's words are in its source. */
export function readTable(source: string): Table {
  const rows: Row[] = [];
  let align: Table['align'] = [];
  let at = 0;
  source.split('\n').forEach((line, index) => {
    const cells: Cell[] = [];
    const start = /^\s*\|?/.exec(line)![0].length;
    const end = line.replace(/\s+$/, '').replace(/(?<!\\)\|$/, '').length;
    let from = start;
    for (let i = start; i <= end; i++) {
      if (i < end && !(line[i] === '|' && line[i - 1] !== '\\')) continue;
      const raw = line.slice(from, i);
      const text = raw.trim();
      const lead = text ? raw.length - raw.trimStart().length : Math.min(1, raw.length);
      cells.push({ from: at + from + lead, to: at + from + lead + text.length, text });
      from = i + 1;
    }
    if (index === 1)
      align = cells.map(({ text }) =>
        /^:.*:$/.test(text) ? 'center' : text.endsWith(':') ? 'right' : text.startsWith(':') ? 'left' : '',
      );
    else rows.push({ from: at, to: at + line.length, cells });
    at += line.length + 1;
  });
  return { rows, align };
}

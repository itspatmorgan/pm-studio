// A table in a document, edited where it stands: each cell is a field with its own words, written back to its place in
// the file. Tab goes to the next cell, and Enter to the one below, adding a row after the last.
import { EditorView, WidgetType } from '@codemirror/view';
import { inlineMarkdown } from './inline';
import { preview } from './context';
import { readTable } from './tableSource';

const shown = (text: string) => text.replaceAll('\\|', '|');
const written = (text: string) => text.replace(/\s*\n\s*/g, ' ').replace(/(?<!\\)\|/g, '\\|');

export class TableWidget extends WidgetType {
  source: string;
  /** Right under a heading, which has the space between them already. */
  close: boolean;
  constructor(source: string, close: boolean) {
    super();
    this.source = source;
    this.close = close;
  }
  eq(other: TableWidget) {
    return other.source === this.source && other.close === this.close;
  }
  get estimatedHeight() {
    return this.source.split('\n').length * 38;
  }
  toDOM(view: EditorView) {
    const place = document.createElement('div');
    place.className = 'cm-table';
    place.append(document.createElement('table'));
    this.fill(place, view);
    return place;
  }
  updateDOM(place: HTMLElement, view: EditorView) {
    if (!place.classList.contains('cm-table')) return false;
    this.fill(place, view);
    return true;
  }
  ignoreEvent() {
    return true;
  }

  // Brings the drawn table in line with the source, leaving alone the cell being typed in.
  private fill(place: HTMLElement, view: EditorView) {
    const { rows, align } = readTable(this.source);
    place.toggleAttribute('data-close', this.close);
    const table = place.firstElementChild as HTMLTableElement;
    const columns = rows[0]?.cells.length ?? 0;
    const head = table.tHead ?? table.createTHead();
    const body = table.tBodies[0] ?? table.createTBody();
    rows.forEach((row, index) => {
      const section = index ? body : head;
      const line = section.rows[index ? index - 1 : 0] ?? section.insertRow();
      for (let column = 0; column < columns; column++) {
        let cell = line.cells[column];
        if (!cell) {
          cell = document.createElement(index ? 'td' : 'th');
          line.append(cell);
          editable(cell, place, view);
        }
        cell.style.textAlign = align[column] ?? '';
        const text = row.cells[column]?.text ?? '';
        if (cell === document.activeElement) {
          if (written(cell.textContent ?? '').trim() !== text) cell.textContent = shown(text);
        } else if (cell.dataset.text !== text) draw(cell, text, view);
        cell.dataset.text = text;
      }
      while (line.cells.length > columns) line.deleteCell(-1);
    });
    while (body.rows.length > rows.length - 1) body.deleteRow(-1);
  }
}

const draw = (cell: HTMLElement, text: string, view: EditorView) =>
  cell.replaceChildren(...inlineMarkdown(shown(text), view.state.facet(preview).href));

// The table's place in the file now, read from the page, since text above it moves it.
function tableAt(place: HTMLElement, view: EditorView) {
  const from = view.posAtDOM(place);
  let last = view.state.doc.lineAt(from);
  while (last.number < view.state.doc.lines && view.state.doc.line(last.number + 1).text.includes('|'))
    last = view.state.doc.line(last.number + 1);
  return { from, ...readTable(view.state.doc.sliceString(from, last.to)) };
}

function editable(cell: HTMLTableCellElement, place: HTMLElement, view: EditorView) {
  if (view.state.readOnly) return;
  cell.contentEditable = 'plaintext-only';
  cell.spellcheck = true;
  const at = () => ({
    row:
      cell.parentElement!.parentElement!.tagName === 'THEAD'
        ? 0
        : (cell.parentElement as HTMLTableRowElement).sectionRowIndex + 1,
    column: cell.cellIndex,
  });
  const goTo = (row: number, column: number) => {
    const target = (place.firstElementChild as HTMLTableElement).rows[row]?.cells[column];
    if (!target) return false;
    target.focus();
    getSelection()?.selectAllChildren(target);
    getSelection()?.collapseToEnd();
    return true;
  };
  cell.addEventListener('focus', () => {
    // The words as they're written, so a link or a bold word can be changed.
    if (cell.childElementCount) cell.textContent = shown(cell.dataset.text ?? '');
  });
  cell.addEventListener('blur', () => draw(cell, cell.dataset.text ?? '', view));
  cell.addEventListener('input', () => {
    const { row, column } = at();
    const table = tableAt(place, view);
    const target = table.rows[row]?.cells[column];
    const text = written(cell.textContent ?? '').trim();
    cell.dataset.text = text;
    if (target) {
      view.dispatch({
        changes: { from: table.from + target.from, to: table.from + target.to, insert: text },
        userEvent: 'input.type',
      });
    } else if (table.rows[row]) {
      // A row written with fewer cells than the table has.
      const cells = Array.from({ length: table.rows[0]!.cells.length }, (_, i) =>
        i === column ? text : (table.rows[row]!.cells[i]?.text ?? ''),
      );
      view.dispatch({
        changes: {
          from: table.from + table.rows[row]!.from,
          to: table.from + table.rows[row]!.to,
          insert: `| ${cells.join(' | ')} |`,
        },
        userEvent: 'input.type',
      });
    }
  });
  cell.addEventListener('keydown', event => {
    // The editor around the table has its own keys, which aren't for a cell. Undo is.
    if (!((event.metaKey || event.ctrlKey) && 'zsy'.includes(event.key.toLowerCase()))) event.stopPropagation();
    if (event.isComposing) return;
    const { row, column } = at();
    const rows = (place.firstElementChild as HTMLTableElement).rows;
    const columns = rows[0]!.cells.length;
    if (event.key === 'Tab') {
      const next = row * columns + column + (event.shiftKey ? -1 : 1);
      if (goTo(Math.floor(next / columns), ((next % columns) + columns) % columns)) event.preventDefault();
      else if (!event.shiftKey) {
        event.preventDefault();
        leave(1);
      }
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (row < rows.length - 1) {
        goTo(row + 1, column);
        return;
      }
      const table = tableAt(place, view);
      view.dispatch({
        changes: { from: table.from + table.rows.at(-1)!.to, insert: `\n|${'  |'.repeat(columns)}` },
        userEvent: 'input',
      });
      goTo(row + 1, 0);
    } else if (event.key === 'Backspace' && row > 0 && !rows[row]!.textContent) {
      // An empty row goes with one more press.
      event.preventDefault();
      const table = tableAt(place, view);
      const gone = table.rows[row]!;
      goTo(row - 1, column);
      view.dispatch({ changes: { from: table.from + gone.from - 1, to: table.from + gone.to }, userEvent: 'delete' });
    } else if (event.key === 'ArrowDown' && row < rows.length - 1) {
      event.preventDefault();
      goTo(row + 1, column);
    } else if (event.key === 'ArrowUp' && row > 0) {
      event.preventDefault();
      goTo(row - 1, column);
    } else if (event.key === 'ArrowDown' || event.key === 'Escape') {
      event.preventDefault();
      leave(1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      leave(-1);
    }
  });
  function leave(side: 1 | -1) {
    const table = tableAt(place, view);
    const doc = view.state.doc;
    const end = table.from + table.rows.at(-1)!.to;
    // A table at the end of the file has no line after it yet.
    if (side === 1 && end === doc.length) view.dispatch({ changes: { from: end, insert: '\n\n' }, userEvent: 'input' });
    view.focus();
    view.dispatch({
      selection: { anchor: side === 1 ? Math.min(view.state.doc.length, end + 1) : Math.max(0, table.from - 1) },
    });
  }
}

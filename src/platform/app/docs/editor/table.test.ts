import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readTable } from './tableSource.ts';

const source = '| Kind | Its `a \\| b` |\n| :-- | --: |\n| View |  |\n|Canvas|two|';

test('a table’s cells know where their words are', () => {
  const { rows, align } = readTable(source);
  assert.deepEqual(align, ['left', 'right']);
  assert.deepEqual(
    rows.map(row => row.cells.map(cell => cell.text)),
    [
      ['Kind', 'Its `a \\| b`'],
      ['View', ''],
      ['Canvas', 'two'],
    ],
  );
  for (const cell of rows.flatMap(row => row.cells)) assert.equal(source.slice(cell.from, cell.to), cell.text);
});

test('words typed in an empty cell stay between its bars', () => {
  const empty = readTable(source).rows[1]!.cells[1]!;
  assert.match(source.slice(0, empty.from) + 'new' + source.slice(empty.to), /\| View \| new \|\n/);
});

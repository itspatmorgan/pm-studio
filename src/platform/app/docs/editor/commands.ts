// The keys of a document that differ from a code editor's: Enter starts a paragraph, and Backspace at its start joins it
// to the one before, so the blank lines Markdown needs between them take care of themselves.
import { insertNewlineContinueMarkup, deleteMarkupBackward } from '@codemirror/lang-markdown';
import { syntaxTree } from '@codemirror/language';
import { EditorSelection, type ChangeSpec, type EditorState } from '@codemirror/state';
import type { Command, KeyBinding } from '@codemirror/view';
import type { SyntaxNode } from '@lezer/common';

const within = (state: EditorState, at: number, name: RegExp) => {
  for (let node: SyntaxNode | null = syntaxTree(state).resolveInner(at, -1); node; node = node.parent)
    if (name.test(node.name)) return node;
  return null;
};

const paragraph: Command = ({ state, dispatch }) => {
  const { from, to } = state.selection.main;
  const line = state.doc.lineAt(from);
  if (!line.text.trim() || within(state, from, /^(?:ListItem|Blockquote|FencedCode|CodeBlock|HTMLBlock)$/))
    return false;
  // The blank line after this one is already there when the next paragraph is.
  dispatch(
    state.update({
      changes: { from, to, insert: '\n\n' },
      selection: { anchor: from + 2 },
      scrollIntoView: true,
      userEvent: 'input',
    }),
  );
  return true;
};

const lineBreak: Command = ({ state, dispatch }) => {
  if (within(state, state.selection.main.from, /^(?:FencedCode|CodeBlock)$/)) return false;
  dispatch(state.update(state.replaceSelection('\\\n'), { scrollIntoView: true, userEvent: 'input' }));
  return true;
};

const join: Command = ({ state, dispatch }) => {
  const { main } = state.selection;
  if (!main.empty) return false;
  const line = state.doc.lineAt(main.from);
  if (main.from !== line.from || line.number < 3) return false;
  const above = state.doc.line(line.number - 1);
  const before = state.doc.line(line.number - 2);
  if (within(state, main.from, /^(?:FencedCode|CodeBlock)$/)) return false;
  // On the blank line between two paragraphs there's nothing to take away but the gap they need.
  if (!line.text && above.text && line.number < state.doc.lines && state.doc.line(line.number + 1).text) {
    dispatch(state.update({ selection: { anchor: above.to }, scrollIntoView: true }));
    return true;
  }
  const text = /^(?:Paragraph|ATXHeading\d)$/;
  if (above.text || !before.text || !line.text || !within(state, before.to, text)) return false;
  if (!text.test(syntaxTree(state).resolveInner(line.from, 1).name) && !within(state, line.from + 1, /^Paragraph$/))
    return false;
  dispatch(
    state.update({
      changes: { from: before.to, to: line.from },
      selection: { anchor: before.to },
      scrollIntoView: true,
      userEvent: 'delete.backward',
    }),
  );
  return true;
};

// Wraps the selection in a mark, or takes the mark away when it's already in one.
const wrap =
  (mark: string, node: RegExp): Command =>
  ({ state, dispatch }) => {
    dispatch(
      state.update(
        state.changeByRange(range => {
          const inside =
            within(state, range.to, node) ?? within(state, Math.min(state.doc.length, range.from + 1), node);
          if (inside && inside.from <= range.from && inside.to >= range.to) {
            const changes: ChangeSpec[] = [
              { from: inside.from, to: inside.from + mark.length },
              { from: inside.to - mark.length, to: inside.to },
            ];
            const set = state.changes(changes);
            return { changes, range: EditorSelection.range(set.mapPos(range.from), set.mapPos(range.to)) };
          }
          const word = range.empty ? (state.wordAt(range.head) ?? range) : range;
          return {
            changes: [
              { from: word.from, insert: mark },
              { from: word.to, insert: mark },
            ],
            range: EditorSelection.range(word.from + mark.length, word.to + mark.length),
          };
        }),
        { userEvent: 'input' },
      ),
    );
    return true;
  };

const link: Command = ({ state, dispatch }) => {
  const { main } = state.selection;
  const word = main.empty ? (state.wordAt(main.head) ?? main) : main;
  const words = state.sliceDoc(word.from, word.to);
  dispatch(
    state.update({
      changes: { from: word.from, to: word.to, insert: `[${words}]()` },
      // The address is what's missing, or the words when there are none.
      selection: { anchor: words ? word.from + words.length + 3 : word.from + 1 },
      userEvent: 'input',
    }),
  );
  return true;
};

export const documentKeys: KeyBinding[] = [
  { key: 'Enter', run: view => paragraph(view) || insertNewlineContinueMarkup(view), shift: lineBreak },
  { key: 'Backspace', run: view => join(view) || deleteMarkupBackward(view) },
  { key: 'Mod-b', run: wrap('**', /^StrongEmphasis$/), preventDefault: true },
  { key: 'Mod-i', run: wrap('*', /^Emphasis$/), preventDefault: true },
  { key: 'Mod-e', run: wrap('`', /^InlineCode$/), preventDefault: true },
  { key: 'Mod-k', run: link, preventDefault: true },
];

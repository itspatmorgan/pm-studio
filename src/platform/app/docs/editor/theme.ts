// How a document looks while it's edited: the same type, spacing and colors as the reader's (Prose.tsx), whose class the
// editor also carries, so its links, code, bold words and tables take the reader's own styles. What's here is only what
// the editor lays out by line: headings, lists, code blocks and the gaps between paragraphs.
import { EditorView } from '@codemirror/view';

const mono = 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

export const documentTheme = EditorView.theme({
  '&': { height: 'auto', fontSize: '14px', backgroundColor: 'transparent', color: 'inherit' },
  '.cm-scroller': { fontFamily: 'inherit', lineHeight: '24px', overflow: 'visible' },
  '.cm-content': { minWidth: '0', width: '100%', padding: '0 0 40vh', caretColor: 'var(--foreground)' },
  '.cm-line': { padding: '0' },
  // The editor's own images beside a widget aren't pictures in the document.
  '.cm-content img.cm-widgetBuffer': { display: 'inline', margin: '0' },
  '.cm-cursor': { borderLeftWidth: '1.5px' },
  '.cm-placeholder': { color: 'var(--muted-foreground)' },
  // A blank line in the file is the space between two paragraphs.
  '.cm-line.cm-blank': { lineHeight: '16px' },
  '.cm-heading': { color: 'var(--tw-prose-headings)', fontWeight: '600' },
  '.cm-h1': { fontSize: '30px', lineHeight: '36px', letterSpacing: '-0.025em', paddingTop: '16px' },
  '.cm-h2': { fontSize: '20px', lineHeight: '28px', fontWeight: '700', paddingTop: '16px' },
  '.cm-h3': { fontSize: '18px', lineHeight: '28px', paddingTop: '12px' },
  '.cm-h4, .cm-h5, .cm-h6': { lineHeight: '20px', paddingTop: '4px' },
  '.cm-line.cm-first': { paddingTop: '0' },
  '.cm-h2.cm-after-drawn': { paddingTop: '8px' },
  '.cm-h3.cm-after-drawn': { paddingTop: '4px' },
  '.cm-mark, .cm-mark *': { color: 'var(--muted-foreground)', opacity: '0.7', fontWeight: '400' },
  '.cm-content a': { cursor: 'text' },
  '.cm-content a[href]': { cursor: 'pointer' },
  '.cm-marker': {
    display: 'inline-block',
    width: '28px',
    marginLeft: '-28px',
    paddingRight: '8px',
    textAlign: 'right',
    color: 'var(--tw-prose-counters)',
    userSelect: 'none',
  },
  '.cm-bullet::before': {
    content: '""',
    display: 'inline-block',
    width: '5px',
    height: '5px',
    marginRight: '9px',
    borderRadius: '50%',
    verticalAlign: '3px',
    backgroundColor: 'var(--tw-prose-bullets)',
  },
  '.cm-item input[type=checkbox]': { margin: '0 6px 0 -20px', verticalAlign: '-1px', accentColor: 'var(--primary)' },
  '.cm-quote': {
    paddingLeft: '18px',
    borderLeft: '4px solid var(--tw-prose-quote-borders)',
    color: 'var(--tw-prose-quotes)',
    fontStyle: 'italic',
    fontWeight: '500',
  },
  '.cm-rule-line': { padding: '16px 0' },
  '.cm-rule': { display: 'block', borderTop: '1px solid var(--tw-prose-hr)', margin: '12px 0 11px' },
  '.cm-line.cm-code': {
    padding: '0 12px',
    fontFamily: mono,
    fontSize: '12px',
    lineHeight: '20px',
    color: 'var(--foreground)',
    backgroundColor: 'color-mix(in oklab, var(--muted) 50%, transparent)',
    borderLeft: '1px solid var(--border)',
    borderRight: '1px solid var(--border)',
  },
  '.cm-line.cm-code-first': { borderTop: '1px solid var(--border)', borderRadius: '4px 4px 0 0' },
  '.cm-line.cm-code-last': { borderBottom: '1px solid var(--border)', borderRadius: '0 0 4px 4px' },
  '.cm-line.cm-fence': { lineHeight: '8px', height: '8px' },
  '.cm-fence-open': { color: 'var(--muted-foreground)' },
  // What's drawn in the text keeps its own space, less the blank line beside it.
  '.cm-drawn, .cm-table': { display: 'flow-root', whiteSpace: 'normal', overflowWrap: 'normal', wordBreak: 'normal' },
  '.cm-table': { overflowX: 'auto' },
  '.cm-drawn > *': { marginTop: '8px', marginBottom: '8px' },
  '.cm-table table': { marginTop: '8px', marginBottom: '8px' },
  '[data-close] > *, .cm-table[data-close] table': { marginTop: '0' },
  '.cm-table :is(th, td):empty:not(:focus)': { lineHeight: '0' },
  '.cm-table :is(th, td)': { outline: 'none', cursor: 'text' },
  '.cm-table :is(th, td):focus': { boxShadow: 'inset 0 0 0 1.5px var(--ring)', borderRadius: '4px' },
  // A selection over a whole table is the editor's own, drawn behind it.
  '.cm-table:not(:focus-within) ::selection': { color: 'inherit', backgroundColor: 'transparent' },
  // An agent's words, as they come in.
  '.cm-arrived': {
    backgroundColor: 'color-mix(in oklab, var(--fx-yellow) 28%, transparent)',
    borderRadius: '2px',
  },
  '@media (prefers-reduced-motion: no-preference)': {
    '.cm-arrived': { animation: 'cm-arrived 2.4s ease-out forwards' },
  },
  '@keyframes cm-arrived': { '60%': {}, '100%': { backgroundColor: 'transparent' } },
});

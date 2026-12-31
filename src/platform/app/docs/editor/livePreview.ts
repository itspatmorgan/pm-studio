// Markdown shown as the page it makes, while it's edited. The text in the editor is the file's own; this only decides
// how each part of it looks. A mark (**, a link's address) shows while the cursor is in what it marks, and is out of the
// way otherwise. What a document draws from its text, such as a table or an embed, is drawn in its place.
import { ensureSyntaxTree, syntaxTree } from '@codemirror/language';
import { StateEffect, StateField, type EditorState, type Extension, type Range } from '@codemirror/state';
import { Decoration, EditorView, WidgetType, type DecorationSet } from '@codemirror/view';
import type { SyntaxNode } from '@lezer/common';
import { documentHead, type DocumentHead } from './head';
import { preview, type Drawn, type Preview } from './context';
import { TableWidget } from './table';

// Whether the cursor is in the document, and whether a press is still going on. Nothing opens or closes during a press:
// the words would move under the pointer.
const focusChanged = StateEffect.define<boolean>();
const pressChanged = StateEffect.define<boolean>();

const FILE = /\.[a-z0-9]+(?:[?#]|$)/i;
const PICTURE = /\.(?:png|jpe?g|gif|webp|svg|avif|ico)(?:[?#]|$)/i;
/** Whether an image's address is a file of the prototype, which is embedded (src/platform/node/build/rehype-file-embeds.js). */
const embeds = (url: string) => FILE.test(url) && !PICTURE.test(url);

class DrawnWidget extends WidgetType {
  drawn: Drawn;
  /** Right under a heading, which has the space between them already. */
  close: boolean;
  constructor(drawn: Drawn, close: boolean) {
    super();
    this.drawn = drawn;
    this.close = close;
  }
  eq(other: DrawnWidget) {
    return other.close === this.close && JSON.stringify(other.drawn) === JSON.stringify(this.drawn);
  }
  toDOM(view: EditorView) {
    const place = document.createElement('div');
    place.className = 'cm-drawn';
    place.toggleAttribute('data-close', this.close);
    view.state.facet(preview).places.set(place, this.drawn);
    return place;
  }
  updateDOM(place: HTMLElement, view: EditorView) {
    if (!place.classList.contains('cm-drawn')) return false;
    place.toggleAttribute('data-close', this.close);
    view.state.facet(preview).places.set(place, this.drawn);
    return true;
  }
  destroy(place: HTMLElement) {
    // The page draws into it, so it's let go of once the editor is done with it.
    this.released?.(place);
  }
  released?: (place: HTMLElement) => void;
  get estimatedHeight() {
    return 320;
  }
  ignoreEvent() {
    return true;
  }
}

class MarkerWidget extends WidgetType {
  text: string;
  constructor(text: string) {
    super();
    this.text = text;
  }
  eq(other: MarkerWidget) {
    return other.text === this.text;
  }
  toDOM() {
    const marker = document.createElement('span');
    marker.className = this.text === '•' ? 'cm-marker cm-bullet' : 'cm-marker';
    if (this.text !== '•') marker.textContent = this.text;
    return marker;
  }
}

class TaskWidget extends WidgetType {
  done: boolean;
  constructor(done: boolean) {
    super();
    this.done = done;
  }
  eq(other: TaskWidget) {
    return other.done === this.done;
  }
  toDOM(view: EditorView) {
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = this.done;
    box.setAttribute('aria-label', 'Done');
    box.onchange = () => {
      const at = view.posAtDOM(box);
      view.dispatch({ changes: { from: at + 1, to: at + 2, insert: box.checked ? 'x' : ' ' }, userEvent: 'input' });
    };
    return box;
  }
  ignoreEvent() {
    return true;
  }
}

class PictureWidget extends WidgetType {
  src: string;
  alt: string;
  constructor(src: string, alt: string) {
    super();
    this.src = src;
    this.alt = alt;
  }
  eq(other: PictureWidget) {
    return other.src === this.src && other.alt === this.alt;
  }
  toDOM() {
    const picture = document.createElement('img');
    picture.src = this.src;
    picture.alt = this.alt;
    return picture;
  }
}

class PlainWidget extends WidgetType {
  make: () => HTMLElement;
  name: string;
  constructor(name: string, make: () => HTMLElement) {
    super();
    this.name = name;
    this.make = make;
  }
  eq(other: PlainWidget) {
    return other.name === this.name;
  }
  toDOM() {
    return this.make();
  }
}
const nothing = new PlainWidget('nothing', () => document.createElement('div'));
const space = new PlainWidget('space', () => {
  const gap = document.createElement('span');
  gap.textContent = ' ';
  gap.style.whiteSpace = 'normal';
  return gap;
});
const rule = new PlainWidget('rule', () => {
  const line = document.createElement('span');
  line.className = 'cm-rule';
  return line;
});

const hidden = Decoration.replace({});
const WRAPS: Record<string, { tag: string; mark: string }> = {
  Emphasis: { tag: 'em', mark: 'EmphasisMark' },
  StrongEmphasis: { tag: 'strong', mark: 'EmphasisMark' },
  Strikethrough: { tag: 'del', mark: 'StrikethroughMark' },
  InlineCode: { tag: 'code', mark: 'CodeMark' },
};

const isHeading = (node: SyntaxNode | null) => Boolean(node && /Heading\d$/.test(node.name));
const depthOf = (node: SyntaxNode) => {
  let depth = 0;
  for (let at: SyntaxNode | null = node; at; at = at.parent)
    if (at.name === 'BulletList' || at.name === 'OrderedList') depth++;
  return depth;
};

type Look = {
  focused: boolean;
  pressed: boolean;
  head: DocumentHead;
  decorations: DecorationSet;
  drawn: DecorationSet;
};

function look(state: EditorState, focused: boolean): Pick<Look, 'head' | 'decorations' | 'drawn'> {
  const doc = state.doc;
  const head = documentHead(doc.toString());
  const all: Range<Decoration>[] = [];
  // What stands in for text, which the cursor steps over.
  const solid: Range<Decoration>[] = [];
  const { href } = state.facet(preview);
  const text = (from: number, to: number) => doc.sliceString(from, to);
  // A selection that takes in more than the marked words is about those words, not their marks.
  const touched = (from: number, to: number) =>
    focused &&
    state.selection.ranges.some(range =>
      range.empty ? range.from <= to && range.to >= from : range.from >= from && range.to <= to,
    );
  const hide = (from: number, to: number) => {
    if (from < to) all.push(hidden.range(from, to));
  };
  const stand = (from: number, to: number, widget: WidgetType, block = false) => {
    const range = Decoration.replace({ widget, block }).range(from, to);
    all.push(range);
    solid.push(range);
  };
  const line = (at: number, spec: { class?: string; style?: string; attributes?: Record<string, string> }) => {
    const { style, ...rest } = spec;
    all.push(
      Decoration.line({ ...rest, attributes: { ...spec.attributes, ...(style ? { style } : {}) } }).range(
        doc.lineAt(at).from,
      ),
    );
  };
  const eachLine = (from: number, to: number, work: (from: number, to: number) => void) => {
    for (let at = doc.lineAt(from); ; at = doc.line(at.number + 1)) {
      work(at.from, at.to);
      if (at.to >= to || at.number === doc.lines) break;
    }
  };

  // The head has its own fields above the editor. Its last line break stays, so the words start on a line of their own.
  const top = Math.min(head.to, doc.length);
  if (top > 0) {
    const end = doc.lineAt(top).from === top ? top - 1 : top;
    stand(0, end, nothing, true);
  }

  // A table, a diagram or an embed, which keeps a space of its own.
  const drawsItself = (node: SyntaxNode | null) =>
    node?.name === 'Table' ||
    (node?.name === 'FencedCode' && /^\W*mermaid/.test(text(node.from, node.to))) ||
    (node?.name === 'Paragraph' && node.firstChild?.name === 'Image' && node.firstChild.to === node.to);
  const tree = ensureSyntaxTree(state, doc.length, 200) ?? syntaxTree(state);
  tree.iterate({
    enter(ref) {
      const { name, from, to } = ref;
      if (to <= top && name !== 'Document' && ref.node.parent) return false;
      const heading = /^(?:ATX|Setext)Heading(\d)$/.exec(name);
      if (heading) {
        const first = from === top ? ' cm-first' : drawsItself(ref.node.prevSibling) ? ' cm-after-drawn' : '';
        line(from, {
          class: `cm-heading cm-h${heading[1]}${first}`,
          attributes: { role: 'heading', 'aria-level': heading[1] },
        });
        return;
      }
      if (name === 'HeaderMark') {
        const at = doc.lineAt(from);
        if (touched(at.from, at.to)) all.push(Decoration.mark({ class: 'cm-mark' }).range(from, to));
        else if (from === at.from) hide(from, Math.min(at.to, to + 1));
        else hide(/\s/.test(text(from - 1, from)) ? from - 1 : from, to);
        return;
      }
      const wrap = WRAPS[name];
      if (wrap) {
        all.push(Decoration.mark({ tagName: wrap.tag }).range(from, to));
        const open = touched(from, to);
        for (const mark of ref.node.getChildren(wrap.mark))
          if (open) all.push(Decoration.mark({ class: 'cm-mark' }).range(mark.from, mark.to));
          else hide(mark.from, mark.to);
        return;
      }
      if (name === 'Escape') {
        if (!touched(from, to)) hide(from, from + 1);
        return;
      }
      if (name === 'Image') {
        const url = ref.node.getChild('URL');
        const address = url ? text(url.from, url.to) : '';
        const marks = ref.node.getChildren('LinkMark');
        const label = marks[1] ? text(marks[0]!.to, marks[1].from) : '';
        const at = doc.lineAt(from);
        const alone = !at.text.slice(0, from - at.from).trim() && !at.text.slice(to - at.from).trim();
        if (embeds(address) && alone && ref.node.parent?.name === 'Paragraph') {
          const widget = placed(
            state,
            { kind: 'embed', source: address, label: label || 'Artifact' },
            isHeading(ref.node.parent.prevSibling),
          );
          if (touched(at.from, at.to)) all.push(Decoration.widget({ widget, block: true, side: 1 }).range(at.to));
          else stand(at.from, at.to, widget, true);
        } else if (!touched(from, to)) {
          if (embeds(address)) link(from, to, address, marks);
          else stand(from, to, new PictureWidget(address, label));
        }
        return false;
      }
      if (name === 'Link') {
        const url = ref.node.getChild('URL');
        if (url) link(from, to, text(url.from, url.to), ref.node.getChildren('LinkMark'));
        return;
      }
      if (
        name === 'Autolink' ||
        (name === 'URL' && !['Link', 'Image', 'Autolink'].includes(ref.node.parent?.name ?? ''))
      ) {
        const url = name === 'URL' ? ref.node : ref.node.getChild('URL');
        if (url) link(from, to, text(url.from, url.to), ref.node.getChildren('LinkMark'));
        return false;
      }
      if (name === 'ListItem') {
        const depth = depthOf(ref.node);
        const before = from > top ? doc.lineAt(from - 1).text : '';
        const above = ref.node.prevSibling?.name === 'ListItem';
        const nested = depth > 1 && !above;
        const gap = !before.trim()
          ? 0
          : nested ||
              (above &&
                ref.node.prevSibling!.getChildren('BulletList').length +
                  ref.node.prevSibling!.getChildren('OrderedList').length)
            ? 8
            : above
              ? 4
              : 0;
        const indent = depth * 28;
        const mark = ref.node.getChild('ListMark');
        const task = ref.node.getChild('Task');
        const at = doc.lineAt(from);
        line(from, { class: 'cm-item', style: `padding-left:${indent}px;padding-top:${gap}px` });
        if (mark) {
          const end = Math.min(at.to, mark.to + (/^[ \t]/.test(text(mark.to, mark.to + 1)) ? 1 : 0));
          const ordered = ref.node.parent?.name === 'OrderedList';
          stand(at.from, end, new MarkerWidget(task ? '' : ordered ? text(mark.from, mark.to) : '•'));
        }
        // Its other lines, up to the lists inside it, line up with its words.
        eachLine(from, to, (start, end) => {
          if (start <= from || !text(start, end).trim()) return;
          const child = tree.resolveInner(start + (/^\s*/.exec(text(start, end))?.[0].length ?? 0), 1);
          let owner: SyntaxNode | null = child;
          while (owner && owner.name !== 'ListItem') owner = owner.parent;
          if (owner?.from !== from) return;
          line(start, { style: `padding-left:${indent}px` });
          hide(start, start + (/^[ \t]*/.exec(text(start, end))?.[0].length ?? 0));
        });
        return;
      }
      if (name === 'TaskMarker') {
        stand(from, to, new TaskWidget(/x/i.test(text(from, to))));
        return;
      }
      if (name === 'Blockquote') {
        eachLine(from, to, start => line(start, { class: 'cm-quote' }));
        return;
      }
      if (name === 'QuoteMark') {
        hide(from, /\s/.test(text(to, to + 1)) && text(to, to + 1) !== '\n' ? to + 1 : to);
        return;
      }
      if (name === 'HorizontalRule') {
        if (!touched(from, to)) stand(from, to, rule);
        line(from, { class: 'cm-rule-line' });
        return;
      }
      if (name === 'FencedCode' || name === 'CodeBlock') {
        const info = ref.node.getChild('CodeInfo');
        const marks = ref.node.getChildren('CodeMark');
        const first = doc.lineAt(from);
        const last = doc.lineAt(to);
        const open = touched(first.from, last.to);
        const closed = marks.length > 1;
        if (info && text(info.from, info.to).split(/\s/)[0] === 'mermaid' && closed) {
          const source = first.number + 1 < last.number ? text(first.to + 1, last.from - 1) : '';
          const widget = placed(state, { kind: 'diagram', source }, isHeading(ref.node.prevSibling));
          if (!open) {
            stand(first.from, last.to, widget, true);
            return false;
          }
          all.push(Decoration.widget({ widget, block: true, side: 1 }).range(last.to));
        }
        eachLine(from, to, (start, end) => {
          const fence = name === 'FencedCode' && (start === first.from || (closed && end === last.to));
          const edge = `${start === first.from ? ' cm-code-first' : ''}${end === last.to ? ' cm-code-last' : ''}`;
          line(start, { class: `cm-code${edge}${fence ? (open ? ' cm-fence-open' : ' cm-fence') : ''}` });
          if (fence && !open) hide(start, end);
        });
        return;
      }
      if (name === 'Table') {
        const first = doc.lineAt(from);
        const last = doc.lineAt(to);
        stand(first.from, last.to, new TableWidget(text(first.from, last.to), isHeading(ref.node.prevSibling)), true);
        return false;
      }
      if (name === 'Comment' || name === 'CommentBlock') {
        all.push(Decoration.mark({ class: 'cm-mark' }).range(from, to));
        return false;
      }
      if (name === 'HardBreak') {
        if (!touched(from, to)) hide(from, to - 1);
        return;
      }
      if (name === 'Paragraph') {
        // A line broken in the file is one line on the page.
        eachLine(from, to, (_, end) => {
          if (end >= to || /(?: {2}|\\)$/.test(text(Math.max(from, end - 2), end))) return;
          const next = /^[ \t>]*/.exec(text(end + 1, doc.lineAt(end + 1).to))?.[0].length ?? 0;
          stand(end, end + 1 + next, space);
        });
      }
    },
  });

  for (let at = doc.lineAt(top); ; at = doc.line(at.number + 1)) {
    if (!at.text && at.from >= top && at.number < doc.lines) {
      const inside = tree.resolveInner(at.from, 1);
      if (!['FencedCode', 'CodeText', 'CodeBlock'].includes(inside.name)) line(at.from, { class: 'cm-blank' });
    }
    if (at.number === doc.lines) break;
  }

  function link(from: number, to: number, url: string, marks: SyntaxNode[]) {
    const open = touched(from, to);
    // A link opens when it's clicked, until the cursor is in it.
    all.push(
      Decoration.mark({
        tagName: 'a',
        attributes: open ? {} : { href: href(url), 'data-to': url },
        inclusive: false,
      }).range(from, to),
    );
    if (open) {
      const close = marks.find((mark, at) => at > 0 && text(mark.from, mark.from + 1) === ']');
      if (close) all.push(Decoration.mark({ class: 'cm-mark' }).range(close.from, to));
      return;
    }
    if (!marks.length) return;
    const start = marks[0]!;
    const words = marks.find((mark, at) => at > 0 && /^[\]>]/.test(text(mark.from, mark.to)));
    hide(start.from, start.to);
    if (words) hide(words.from, to);
  }

  return { head, decorations: Decoration.set(outer(all), true), drawn: Decoration.set(outer(solid), true) };
}

// A mark inside what a widget stands for has nothing to say.
function outer(ranges: Range<Decoration>[]) {
  const solid = ranges.filter(range => range.value.spec.widget && range.from < range.to);
  return ranges.filter(
    range =>
      !solid.some(
        over =>
          over !== range &&
          over.from <= range.from &&
          over.to >= range.to &&
          over.to - over.from > range.to - range.from &&
          !(range.from === range.to && !range.value.spec.widget && over.from === range.from && !over.value.spec.block),
      ),
  );
}

function placed(state: EditorState, drawn: Drawn, close: boolean) {
  const widget = new DrawnWidget(drawn, close);
  const { places } = state.facet(preview);
  widget.released = place => places.delete(place);
  return widget;
}

const field = StateField.define<Look>({
  create: state => ({ focused: false, pressed: false, ...look(state, false) }),
  update(value, tr) {
    let { focused, pressed } = value;
    for (const effect of tr.effects) {
      if (effect.is(focusChanged)) focused = effect.value;
      if (effect.is(pressChanged)) pressed = effect.value;
    }
    const parsed = syntaxTree(tr.state) !== syntaxTree(tr.startState);
    if (
      !tr.docChanged &&
      (pressed || (!tr.selection && focused === value.focused && pressed === value.pressed && !parsed))
    )
      return focused === value.focused && pressed === value.pressed ? value : { ...value, focused, pressed };
    return { focused, pressed, ...look(tr.state, focused) };
  },
  provide: field => [
    EditorView.decorations.from(field, value => value.decorations),
    EditorView.atomicRanges.of(view => view.state.field(field).drawn),
  ],
});

/** The document's head, as the editor has it now. */
export const headOf = (state: EditorState) => state.field(field).head;

export function livePreview(options: Preview): Extension {
  return [
    preview.of(options),
    field,
    EditorView.focusChangeEffect.of((_, focusing) => focusChanged.of(focusing)),
    EditorView.domEventHandlers({
      mousedown(event, view) {
        if (event.button !== 0) return;
        view.dispatch({ effects: pressChanged.of(true) });
        const done = () => {
          window.removeEventListener('mouseup', done);
          // After the press has put the cursor where it goes.
          setTimeout(() => view.dom.isConnected && view.dispatch({ effects: pressChanged.of(false) }));
        };
        window.addEventListener('mouseup', done);
      },
    }),
  ];
}

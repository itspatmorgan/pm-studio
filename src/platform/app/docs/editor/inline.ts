// The words of one table cell, with their Markdown drawn: bold, italic, code, and links. The rest of a document is drawn
// by the editor itself (livePreview.ts).
import { GFM, parser } from '@lezer/markdown';
import type { SyntaxNode } from '@lezer/common';

const markdown = parser.configure(GFM);
const TAGS: Record<string, string> = {
  Emphasis: 'em',
  StrongEmphasis: 'strong',
  Strikethrough: 'del',
  InlineCode: 'code',
};

export function inlineMarkdown(text: string, href: (written: string) => string): Node[] {
  const words = (node: SyntaxNode, from: number, to: number): Node[] => {
    const parts: Node[] = [];
    let at = from;
    const plain = (end: number) => {
      if (end > at) parts.push(document.createTextNode(text.slice(at, end)));
    };
    for (let child = node.firstChild; child; child = child.nextSibling) {
      if (child.to <= from || child.from >= to) continue;
      plain(child.from);
      at = child.to;
      if (/Mark$/.test(child.name)) continue;
      const url = child.name === 'URL' ? child : child.getChild('URL');
      if (TAGS[child.name]) {
        const element = document.createElement(TAGS[child.name]!);
        element.append(...words(child, child.from, child.to));
        parts.push(element);
      } else if (url) {
        const link = document.createElement('a');
        const written = text.slice(url.from, url.to);
        link.href = href(written);
        link.dataset.to = written;
        const [open, close] = child.getChildren('LinkMark');
        if (child.name === 'URL' || child.name === 'Autolink') link.append(written);
        else link.append(...words(child, open?.to ?? child.from, close?.from ?? child.to));
        parts.push(link);
      } else if (child.name === 'Escape') parts.push(document.createTextNode(text.slice(child.from + 1, child.to)));
      else parts.push(document.createTextNode(text.slice(child.from, child.to)));
    }
    plain(to);
    return parts;
  };
  const block = markdown.parse(text).topNode.firstChild;
  // A cell holds words, whatever they start with: "- none" isn't a list.
  return block?.name === 'Paragraph' ? words(block, 0, text.length) : [document.createTextNode(text)];
}

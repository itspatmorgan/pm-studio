// One element on the page, or in a view shown on it: finding it under the pointer, and saying what it is in terms an agent
// can find in the code.

export type Pointed = {
  /** What it is: its component, or its tag. */
  name: string;
  text?: string;
  label?: string;
  tag: string;
  /** Where it's written, from the element outwards: each component, and the line that uses it. */
  written: { name: string; at: string; line: number; column: number }[];
  /** The view it's in, when that isn't the page itself. */
  view?: string;
  size: string;
};

type Fiber = {
  type: unknown;
  return: Fiber | null;
  _debugOwner?: Fiber | null;
  _debugStack?: { stack?: string } | string | null;
};

/** The documents of the views on a page, and of any in them. A frame from elsewhere can't be looked into. */
export function frameDocuments(page: Document): Document[] {
  return [...page.querySelectorAll('iframe')].flatMap(frame => {
    const inside = documentIn(frame);
    return inside ? [inside, ...frameDocuments(inside)] : [];
  });
}
function documentIn(frame: HTMLIFrameElement) {
  try {
    return frame.contentDocument;
  } catch {
    return null;
  }
}

const holds = (box: DOMRect, x: number, y: number) => x >= box.left && x < box.right && y >= box.top && y < box.bottom;

/** The element at a point on the page, inside a view when there's one there, even a view that doesn't take the pointer. */
export function elementAt(page: Document, x: number, y: number, ignore?: Element): Element | null {
  const top = page.elementsFromPoint(x, y).find(element => !ignore?.contains(element));
  if (!top) return null;
  const frame = [...page.querySelectorAll('iframe')].findLast(
    frame => top.contains(frame) && holds(frame.getBoundingClientRect(), x, y) && documentIn(frame),
  );
  if (frame) {
    const box = frame.getBoundingClientRect();
    const scale = box.width / frame.offsetWidth || 1;
    const inside = elementAt(documentIn(frame)!, (x - box.left) / scale, (y - box.top) / scale);
    if (inside && inside !== inside.ownerDocument.documentElement && inside !== inside.ownerDocument.body)
      return inside;
  }
  return top === page.body || top === page.documentElement ? null : top;
}

/** What someone means by the element under the pointer: a whole button rather than its words, a whole icon rather than a line of it. */
export function meantBy(element: Element) {
  const drawn = element.closest('svg') ?? element;
  const control = drawn.closest('button, a, [role="button"]');
  const says = (at: Element) => at.textContent?.trim() ?? '';
  // A card that's one big link still has parts to point at.
  return control && (says(control) === says(drawn) || !control.querySelector('p, h1, h2, h3, h4, img'))
    ? control
    : drawn;
}

/** Where an element is on the page, through the frames it's in and how they're scaled. */
export function boxOf(element: Element) {
  let { left, top, width, height } = element.getBoundingClientRect();
  for (let frame = element.ownerDocument.defaultView?.frameElement; frame; ) {
    const box = frame.getBoundingClientRect();
    const scale = box.width / (frame as HTMLElement).offsetWidth || 1;
    left = box.left + left * scale;
    top = box.top + top * scale;
    width *= scale;
    height *= scale;
    frame = frame.ownerDocument.defaultView?.frameElement;
  }
  return { left, top, width, height };
}

function fiberOf(element: Element): Fiber | null {
  const key = Object.keys(element).find(key => key.startsWith('__reactFiber$'));
  return key ? (element as unknown as Record<string, Fiber>)[key]! : null;
}
function nameOf({ type }: Fiber): string {
  if (typeof type === 'string') return type;
  const of = type as {
    displayName?: string;
    name?: string;
    render?: { name?: string };
    type?: { name?: string };
  } | null;
  return of?.displayName || of?.name || of?.render?.name || of?.type?.name || '';
}
// React keeps where each element was made as a stack: the first of the studio's own files in it is the line that wrote it.
function madeAt({ _debugStack: made }: Fiber) {
  const stack = typeof made === 'string' ? made : made?.stack;
  for (const [, url, line, column] of stack?.matchAll(/(https?:\/\/[^\s)]+):(\d+):(\d+)/g) ?? []) {
    // The dev server serves src/ as its top, and everything else (React, packages) under an address with an @.
    const path = new URL(url!).pathname.slice(import.meta.env.BASE_URL.length);
    if (!path.startsWith('@')) return { at: `src/${path}`, line: Number(line), column: Number(column) };
  }
  return null;
}
// The code that runs a view, rather than what's in it.
const RUNS = /^src\/platform\/(modules\/view\/|app\/(main|router|StudioRoot|shell\/App)\b)/;
const MOST = 6;

function writtenOf(element: Element) {
  const written: Pointed['written'] = [];
  let from: Element | null = element;
  while (from && !fiberOf(from)) from = from.parentElement;
  for (let fiber = from && fiberOf(from); fiber && written.length < MOST; fiber = fiber._debugOwner ?? null) {
    const made = madeAt(fiber);
    if (!made) continue;
    if (RUNS.test(made.at)) break;
    written.push({ name: nameOf(fiber), ...made });
  }
  return written;
}

const short = (text: string | null | undefined, most: number) => {
  const plain = text?.replace(/\s+/g, ' ').trim();
  return plain && plain.length > most ? `${plain.slice(0, most)}…` : plain || undefined;
};

/** What to call an element to a person. */
export function elementName(element: Element) {
  const component = writtenOf(element).find(({ name }) => /^[A-Z]/.test(name))?.name;
  const tag = element.tagName.toLowerCase();
  const text = short((element as HTMLElement).innerText ?? element.textContent, 32);
  // A component is named only when the element is what it draws, rather than something inside it.
  const own = component && component === drawnBy(element) ? component : (TAGS[tag] ?? tag);
  return text ? `${own} “${text}”` : own;
}
const TAGS: Record<string, string> = {
  a: 'Link',
  p: 'Text',
  span: 'Text',
  div: 'Box',
  img: 'Picture',
  svg: 'Drawing',
  canvas: 'Drawing',
  path: 'Shape',
  li: 'List item',
  h1: 'Heading',
  h2: 'Heading',
  h3: 'Heading',
  h4: 'Heading',
  button: 'Button',
};
/** The component whose outermost element this is. */
function drawnBy(element: Element) {
  let fiber = fiberOf(element)?.return;
  while (fiber && typeof fiber.type !== 'string') {
    if (typeof fiber.type === 'function' && /^[A-Z]/.test(nameOf(fiber))) return nameOf(fiber);
    fiber = fiber.return;
  }
  return undefined;
}

export function describeElement(element: Element): Pointed {
  const { width, height } = element.getBoundingClientRect();
  const target = element.ownerDocument.documentElement.dataset.previewTarget;
  const view = target && (JSON.parse(target) as { contributor: string; prototype: string; artifact: string });
  const text = short((element as HTMLElement).innerText ?? element.textContent, 300);
  const label = element.getAttribute('aria-label') ?? element.getAttribute('alt') ?? undefined;
  return {
    name: elementName(element),
    tag: element.tagName.toLowerCase(),
    ...(text && { text }),
    ...(label && { label }),
    written: writtenOf(element),
    ...(view && { view: `src/prototypes/${view.contributor}/${view.prototype}/${view.artifact}` }),
    size: `${Math.round(width)}×${Math.round(height)}`,
  };
}

/** Finds an element again after its page was redrawn: the same place in the same document. */
export function placeOf(element: Element) {
  const page = element.ownerDocument;
  const steps: string[] = [];
  for (let at: Element | null = element; at && at !== page.documentElement; at = at.parentElement)
    steps.unshift(`:nth-child(${[...(at.parentElement?.children ?? [])].indexOf(at) + 1})`);
  const path = `:root > ${steps.join(' > ')}`;
  return () => {
    const found = page.defaultView ? page.querySelector(path) : null;
    return found?.tagName === element.tagName ? found : null;
  };
}

// What the page gives the editor inside it.
import { Facet } from '@codemirror/state';

/** What a part drawn by React is made from. The editor keeps a place for it, and the page draws into it. */
export type Drawn = { kind: 'diagram'; source: string } | { kind: 'embed'; source: string; label: string };
export type Places = { set(place: HTMLElement, drawn: Drawn): void; delete(place: HTMLElement): void };
export type Preview = { places: Places; href(written: string): string };
export const preview = Facet.define<Preview, Preview>({ combine: values => values[0]! });

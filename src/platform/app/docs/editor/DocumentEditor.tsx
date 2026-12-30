// A document written on its own page. It looks as the reader does (MarkdownPage.tsx), and what's typed is the file.
import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from '@tanstack/react-router';
import GithubSlugger from 'github-slugger';
import { defaultKeymap, history, historyKeymap, redo, undo } from '@codemirror/commands';
import { syntaxTree } from '@codemirror/language';
import { search, searchKeymap } from '@codemirror/search';
import { EditorState, Transaction } from '@codemirror/state';
import { drawSelection, EditorView, keymap, placeholder } from '@codemirror/view';
import ArtifactEmbed from '@/platform/app/artifacts/ArtifactEmbed';
import type { ArtifactContext } from '@/platform/app/data/fileTypeModule';
import { useManifest } from '@/platform/app/data/useManifest';
import { MermaidDiagram } from '@/platform/app/diagrams/MermaidDiagram';
import { usePointing } from '@/platform/app/pointing/pointing';
import { PageScroll } from '@/platform/app/shell/PageScroll';
import type { SourceAccess } from '@/platform/core/source/access';
import { markdownSource } from '@/platform/core/source/markdownSource';
import { documentSurface } from '@/platform/core/source/sourceTheme';
import { Button } from '@/platform/systems/studio/components/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/platform/systems/studio/components/dialog';
import { DocArtifact, DocBase } from '../DocBase';
import { TocList, type Heading } from '../DocToc';
import { appAddress } from '../markdownComponents';
import { PROSE } from '../Prose';
import { documentKeys } from './commands';
import type { Drawn, Places } from './context';
import { documentHead, withHead } from './head';
import { headOf, livePreview } from './livePreview';
import { documentTheme } from './theme';
import { arrivals, useDocumentFile } from './useDocumentFile';

type Section = Heading & { at: number };

// The document's headings, with the addresses its links and other pages use for them (rehype-slug's).
function sectionsOf(state: EditorState): Section[] {
  const slugs = new GithubSlugger();
  const found: Section[] = [];
  const top = headOf(state).to;
  syntaxTree(state).iterate({
    enter({ name, from, to }) {
      const level = Number(/^ATXHeading(\d)$/.exec(name)?.[1]);
      if (!level || from < top) return;
      const text = state
        .sliceDoc(from, to)
        .replace(/^#+\s*|\s+#+\s*$/g, '')
        .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/[*`~]|\\(?=[^\w\s])/g, '');
      const id = slugs.slug(text);
      found.push({ id, text, level: level as Heading['level'], at: from });
    },
  });
  return found;
}

export default function DocumentEditor({
  access,
  initial,
  artifact,
  base,
  docKey,
}: {
  access: SourceAccess;
  initial: { content: string; version: string };
  artifact: ArtifactContext;
  base: string;
  docKey: string;
}) {
  const router = useRouter();
  const manifest = useManifest();
  const linking = useRef({ manifest, base });
  linking.current = { manifest, base };
  const host = useRef<HTMLDivElement>(null);
  const file = useDocumentFile(access, initial);
  const { view, changed } = file;
  const [head, setHead] = useState(() => documentHead(initial.content));
  const [sections, setSections] = useState<Section[]>([]);
  const [active, setActive] = useState<string | null>(null);

  // The places in the text the page draws into (diagrams and embeds).
  const drawn = useRef(new Map<HTMLElement, Drawn>());
  const [, redraw] = useReducer((n: number) => n + 1, 0);
  const places = useMemo<Places>(() => {
    let due = false;
    const soon = () => {
      if (due) return;
      due = true;
      queueMicrotask(() => {
        due = false;
        redraw();
      });
    };
    return {
      set(place, what) {
        drawn.current.set(place, what);
        soon();
      },
      delete(place) {
        drawn.current.delete(place);
        soon();
      },
    };
  }, []);

  const open = useCallback(
    (written: string, away: boolean) => {
      const editor = view.current;
      if (written.startsWith('#') && editor) {
        const section = sectionsOf(editor.state).find(({ id }) => id === decodeURIComponent(written.slice(1)));
        if (section) editor.dispatch({ effects: EditorView.scrollIntoView(section.at, { y: 'start', yMargin: 32 }) });
        return;
      }
      const address = appAddress(written, linking.current.base, linking.current.manifest);
      if (!address || away) {
        window.open(
          address ? router.basepath.replace(/\/$/, '') + address.pathname + address.search + address.hash : written,
          '_blank',
          'noopener',
        );
        return;
      }
      void router.navigate({
        to: address.pathname as never,
        search: Object.fromEntries(address.searchParams) as never,
        hash: address.hash.slice(1) || undefined,
      });
    },
    [router, view],
  );

  useLayoutEffect(() => {
    const read = (state: EditorState) => {
      setHead(headOf(state));
      setSections(sectionsOf(state));
    };
    const editor = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        doc: initial.content,
        extensions: [
          history(),
          drawSelection(),
          search({ top: true }),
          documentTheme,
          documentSurface,
          markdownSource(),
          EditorView.lineWrapping,
          EditorView.contentAttributes.of({
            'aria-label': 'Document',
            spellcheck: 'true',
            autocorrect: 'on',
            autocapitalize: 'on',
          }),
          placeholder('Write here'),
          arrivals,
          livePreview({
            places,
            href: written => {
              const address = appAddress(written, linking.current.base, linking.current.manifest);
              return address
                ? router.basepath.replace(/\/$/, '') + address.pathname + address.search + address.hash
                : written;
            },
          }),
          // The head is changed in its own fields: selecting everything and typing leaves it be.
          EditorState.changeFilter.of(tr => {
            const to = headOf(tr.startState).to;
            return to && !tr.annotation(Transaction.remote) && (tr.isUserEvent('input') || tr.isUserEvent('delete'))
              ? [0, to]
              : true;
          }),
          keymap.of([...documentKeys, ...historyKeymap, ...searchKeymap, ...defaultKeymap]),
          EditorView.updateListener.of(update => {
            if (update.docChanged) {
              changed(
                update.view,
                update.transactions.some(tr => tr.docChanged && !tr.annotation(Transaction.remote)),
              );
              read(update.state);
            }
          }),
          EditorView.domEventHandlers({
            mousedown: event => {
              // A press on a link opens it, and leaves the cursor where it was.
              if (event.button === 0 && (event.target as HTMLElement).closest?.('a[data-to]')) event.preventDefault();
              return false;
            },
          }),
        ],
      }),
    });
    view.current = editor;
    read(editor.state);
    const content = host.current!;
    const press = (event: MouseEvent) => {
      const link = (event.target as HTMLElement).closest?.<HTMLElement>('a[data-to]');
      if (!link) return;
      event.preventDefault();
      if (event.type === 'click') open(link.dataset.to!, event.metaKey || event.ctrlKey);
    };
    // Before the editor and a table's cells, which would put the cursor there.
    content.addEventListener('mousedown', press, true);
    content.addEventListener('click', press, true);
    const id = decodeURIComponent(location.hash.slice(1));
    const target = id && sectionsOf(editor.state).find(section => section.id === id);
    if (target) editor.dispatch({ effects: EditorView.scrollIntoView(target.at, { y: 'start', yMargin: 32 }) });
    return () => {
      content.removeEventListener('mousedown', press, true);
      content.removeEventListener('click', press, true);
      view.current = null;
      editor.destroy();
    };
    // The editor lives as long as the page; the document's key remounts it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Which section is being read: the last one whose heading has passed the top.
  useEffect(() => {
    const scroller = host.current?.closest<HTMLElement>('[data-doc-scroll]');
    if (!scroller) return;
    const follow = () => {
      const editor = view.current;
      if (!editor) return;
      const y = scroller.getBoundingClientRect().top + 64 - editor.documentTop;
      const listed = sections.filter(({ level }) => level === 2 || level === 3);
      const passed = listed.filter(({ at }) => at <= editor.state.doc.length && editor.lineBlockAt(at).top <= y).at(-1);
      setActive((passed ?? listed[0])?.id ?? null);
    };
    follow();
    scroller.addEventListener('scroll', follow, { passive: true });
    return () => scroller.removeEventListener('scroll', follow);
  }, [sections, view]);

  // What's selected, or where the cursor is, by its lines in the file.
  usePointing(() => {
    const state = view.current?.state;
    const at = state?.selection.main;
    if (!state || !at || (at.empty && !at.from)) return null;
    const line = (position: number) => state.doc.lineAt(position).number;
    const words = state.sliceDoc(at.from, at.to);
    return {
      lines: at.empty ? `${line(at.from)}` : `${line(at.from)}-${line(at.to)}`,
      section: sections.findLast(section => section.at <= at.from)?.text,
      ...(at.empty ? { cursorIn: state.doc.lineAt(at.from).text } : { selectedText: words }),
    };
  });

  const write = (key: 'title' | 'description', value: string) => {
    const editor = view.current;
    if (editor) editor.dispatch({ changes: withHead(headOf(editor.state), key, value) });
  };
  const intoText = () => {
    const editor = view.current;
    if (!editor) return;
    editor.focus();
    editor.dispatch({ selection: { anchor: Math.min(headOf(editor.state).to, editor.state.doc.length) } });
  };
  const fieldKeys = (event: React.KeyboardEvent) => {
    const editor = view.current;
    if (event.key === 'Enter' || event.key === 'ArrowDown') {
      event.preventDefault();
      intoText();
    } else if (editor && (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z') {
      event.preventDefault();
      (event.shiftKey ? redo : undo)(editor);
    }
  };
  const listed = sections.filter(({ level }) => level === 2 || level === 3);
  const toc = /^toc:\s*true\s*$/m.test(view.current?.state.sliceDoc(0, head.to) ?? initial.content.slice(0, head.to));

  return (
    <div
      data-artifact-identity={docKey}
      data-artifact-phase='ready'
      className='relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden'
    >
      <PageScroll as='div' data-doc-scroll className='relative bg-background text-foreground'>
        <DocArtifact.Provider value={artifact}>
          <DocBase.Provider value={base}>
            <div className='mx-auto flex max-w-5xl items-start justify-center gap-12 px-8 pt-12'>
              <article className='min-w-0 max-w-[65ch] flex-1'>
                <header className='mb-10'>
                  <Field
                    label='Title'
                    value={head.title}
                    fixed={!head.yaml.title && !head.heading}
                    className='text-3xl font-semibold tracking-tight text-foreground'
                    onWrite={value => write('title', value)}
                    onKeyDown={fieldKeys}
                  />
                  {head.yaml.description && (
                    <Field
                      label='Description'
                      value={head.description}
                      className='mt-3 text-base leading-relaxed text-muted-foreground'
                      onWrite={value => write('description', value)}
                      onKeyDown={fieldKeys}
                    />
                  )}
                </header>
                <div ref={host} className={PROSE} />
              </article>
              {toc && (
                <TocList
                  headings={listed}
                  active={active}
                  onOpen={id => {
                    open(`#${id}`, false);
                    window.history.replaceState(window.history.state, '', `#${id}`);
                  }}
                />
              )}
            </div>
            {[...drawn.current].map(([place, what]) =>
              createPortal(
                what.kind === 'diagram' ? (
                  <MermaidDiagram source={what.source} />
                ) : (
                  <ArtifactEmbed source={what.source} label={what.label} />
                ),
                place,
                keyOf(place),
              ),
            )}
          </DocBase.Provider>
        </DocArtifact.Provider>
      </PageScroll>
      {file.failed && (
        <div
          role='alert'
          className='absolute inset-x-0 bottom-0 flex items-center gap-3 border-t border-border bg-background px-4 py-2 text-[12px]'
        >
          <span className='min-w-0 flex-1'>Couldn’t save. {file.failed}</span>
          <Button size='sm' variant='outline' onClick={file.retry}>
            Try again
          </Button>
        </div>
      )}
      <Dialog
        open={file.blocker.status === 'blocked'}
        onOpenChange={isOpen => {
          if (!isOpen) file.blocker.reset?.();
        }}
      >
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>Leave without saving?</DialogTitle>
            <DialogDescription>Your last changes to this document couldn’t be saved.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant='outline' onClick={() => file.blocker.reset?.()}>
              Stay
            </Button>
            <Button variant='destructive' onClick={() => file.blocker.proceed?.()}>
              Leave
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

const keys = new WeakMap<HTMLElement, string>();
let count = 0;
const keyOf = (place: HTMLElement) => {
  if (!keys.has(place)) keys.set(place, `place-${++count}`);
  return keys.get(place)!;
};

// The title or the description: words of their own above the document, on as many lines as they need.
function Field({
  label,
  value,
  fixed = false,
  className,
  onWrite,
  onKeyDown,
}: {
  label: string;
  value: string;
  fixed?: boolean;
  className: string;
  onWrite: (value: string) => void;
  onKeyDown: (event: React.KeyboardEvent) => void;
}) {
  const [typing, setTyping] = useState<string | null>(null);
  return (
    <textarea
      aria-label={label}
      rows={1}
      value={typing ?? value}
      readOnly={fixed}
      placeholder={label}
      onFocus={() => setTyping(value)}
      onBlur={() => setTyping(null)}
      onChange={event => {
        const next = event.target.value.replace(/\n/g, ' ');
        setTyping(next);
        // A document always has a title: an empty one waits for its words.
        if (next.trim()) onWrite(next);
      }}
      onKeyDown={onKeyDown}
      className={`block field-sizing-content w-full resize-none bg-transparent outline-none placeholder:text-muted-foreground/60 ${className}`}
    />
  );
}

// Pointing at one thing on the page, so an agent knows what "this" is: ⌘. outlines what's under the pointer, a click keeps
// it, ⌘C copies it for an agent elsewhere, and Esc lets it go. It works through the views on the page, whether they take the pointer or not.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { HugeiconsIcon } from '@hugeicons/react';
import { Cancel01Icon, Copy01Icon, Tick02Icon } from '@hugeicons/core-free-icons';
import { useRouter, useRouterState } from '@tanstack/react-router';
import { Kbd } from '@/platform/systems/studio/components/kbd';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/platform/systems/studio/components/tooltip';
import { shortcutLabel } from '@/platform/app/shell/artifactShortcuts';
import { contentPalette } from '@/platform/systems/studio/styles/contentPalette';
import { boxOf, elementAt, elementName, meantBy, placeOf } from './element';
import { copyHere } from './copy';
import { answerPointing, setPointed } from './pointing';
import { onPointing, pointShortcut, startPointing } from './shortcut';

export default function Pointer() {
  const [choosing, setChoosing] = useState(false);
  const [over, setOver] = useState<Element | null>(null);
  const [kept, setKept] = useState<Element | null>(null);
  const layer = useRef<HTMLDivElement>(null);
  const pathname = useRouterState({ select: state => state.location.pathname });

  const router = useRouter();
  useEffect(() => answerPointing(router), [router]);
  useEffect(
    () =>
      onPointing(() => {
        setKept(null);
        setOver(null);
        setChoosing(was => !was);
      }),
    [],
  );
  useEffect(() => {
    setPointed(kept);
    return () => setPointed(null);
  }, [kept]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: another page has nothing of this one's to point at.
  useEffect(() => {
    setKept(null);
    setChoosing(false);
  }, [pathname]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (pointShortcut(event)) {
        event.preventDefault();
        startPointing();
      } else if (event.key === 'Escape' && (choosing || kept)) {
        if (choosing) {
          event.preventDefault();
          event.stopPropagation();
        }
        setChoosing(false);
        setKept(null);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [choosing, kept]);
  // The page takes the keyboard, so Esc reaches it from a view.
  useEffect(() => {
    if (choosing) layer.current?.focus();
  }, [choosing]);

  const at = (event: React.PointerEvent | React.MouseEvent) => {
    const under = elementAt(document, event.clientX, event.clientY, layer.current?.parentElement ?? undefined);
    return under && meantBy(under);
  };
  if (!choosing && !kept) return null;
  return createPortal(
    <div data-pointer=''>
      {choosing && (
        <div
          ref={layer}
          role='application'
          aria-label='Point at something. Esc to stop.'
          tabIndex={-1}
          className='fixed inset-0 z-[9998] cursor-crosshair outline-none'
          onPointerMove={event => setOver(at(event))}
          onPointerLeave={() => setOver(null)}
          onClick={event => {
            setKept(at(event));
            setChoosing(false);
          }}
        />
      )}
      {choosing ? (
        over && <Outline key='over' element={over} />
      ) : (
        <Outline key='kept' element={kept!} onGone={setKept} onClear={() => setKept(null)} />
      )}
    </div>,
    document.body,
  );
}

const NAME_ROOM = 28;

/** A line around an element that follows it as the page moves, with what it is. */
function Outline({
  element,
  onGone,
  onClear,
}: {
  element: Element;
  /** The page was drawn again: the element in its place now, or null. */
  onGone?: (now: Element | null) => void;
  onClear?: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const again = placeOf(element);
    let missing = 0;
    const follow = () => {
      frame = requestAnimationFrame(follow);
      if (!element.isConnected) {
        const now = again();
        // A view being drawn again is briefly empty.
        if (now || ++missing > 60) onGone?.(now);
        return;
      }
      const { left, top, width, height } = boxOf(element);
      if (box.current) {
        // All four sides show, even around something larger than the window.
        const [x, y] = [Math.max(0, left - 2), Math.max(0, top - 2)];
        box.current.style.transform = `translate(${x}px, ${y}px)`;
        box.current.style.width = `${Math.min(innerWidth, left + width + 2) - x}px`;
        box.current.style.height = `${Math.min(innerHeight, top + height + 2) - y}px`;
        // The line keeps to the element's own corners, however its view is scaled.
        const corner = Number.parseFloat(getComputedStyle(element).borderTopLeftRadius) || 0;
        const scale = width / (element.getBoundingClientRect().width || 1);
        box.current.style.borderRadius = `${Math.min(corner * scale, height / 2) + 2}px`;
      }
      if (name.current) {
        const y = top > NAME_ROOM + 4 ? top - NAME_ROOM : Math.min(top + height + 6, innerHeight - NAME_ROOM);
        const x = Math.max(4, Math.min(left - 2, innerWidth - name.current.offsetWidth - 4));
        name.current.style.transform = `translate(${x}px, ${Math.max(4, y)}px)`;
      }
    };
    follow();
    return () => cancelAnimationFrame(frame);
  }, [element, onGone]);
  return (
    <>
      <div
        ref={box}
        className='pointer-events-none fixed left-0 top-0 z-[9999] border-2'
        style={{ borderColor: contentPalette.light.blue }}
      />
      <div
        ref={name}
        role='status'
        className='pointer-events-none fixed left-0 top-0 z-[9999] flex h-6 max-w-xs items-center gap-1 rounded-md bg-foreground px-2 text-[12px] text-background'
      >
        <span className='truncate'>{elementName(element)}</span>
        {onClear && <Actions onClear={onClear} />}
      </div>
    </>
  );
}

const typing = () => document.activeElement?.closest('input, textarea, [contenteditable="true"]');

function Actions({ onClear }: { onClear: () => void }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const over = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(over);
  }, [copied]);
  useEffect(() => {
    // Words that are selected are what someone means to copy.
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'c' || !(event.metaKey || event.ctrlKey) || event.shiftKey || event.altKey) return;
      if (typing() || !getSelection()?.isCollapsed) return;
      event.preventDefault();
      void copyHere().then(setCopied);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const button =
    'pointer-events-auto flex size-5 shrink-0 items-center justify-center rounded-sm text-background/70 outline-none hover:bg-background/20 hover:text-background focus-visible:bg-background/20 focus-visible:text-background';
  return (
    <span className='-mr-1.5 flex items-center'>
      <Tooltip>
        <TooltipTrigger
          aria-label={copied ? 'Copied' : 'Copy for a cloud agent'}
          className={button}
          onClick={() => void copyHere().then(setCopied)}
        >
          <HugeiconsIcon icon={copied ? Tick02Icon : Copy01Icon} size={12} />
        </TooltipTrigger>
        <TooltipContent>
          {copied ? 'Copied' : 'Copy for a cloud agent'}
          {!copied && <Kbd>{shortcutLabel('copy')}</Kbd>}
        </TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger aria-label='Stop pointing at this' className={button} onClick={onClear}>
          <HugeiconsIcon icon={Cancel01Icon} size={12} />
        </TooltipTrigger>
        <TooltipContent>
          Stop pointing <Kbd>Esc</Kbd>
        </TooltipContent>
      </Tooltip>
    </span>
  );
}

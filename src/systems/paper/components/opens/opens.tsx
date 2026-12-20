import { Dialog } from '@base-ui/react/dialog';
import { useRef, useState, type ReactNode } from 'react';
import { usePortalContainer } from '#studio/runtime';
import { ArrowExpand01Icon, Cancel01Icon, HugeiconsIcon } from '../../libraries/icons';
import { dots } from '../figure';
import { useDark } from '../theme-hooks';
import { link, Out, serif } from '../type';
import styles from './opens.module.css';

// A small figure that opens the thing it's of. The figure stays as it is, and moves under the pointer as it did. Pressing it opens
// the real one over the page, from where the figure is, and nothing of it is loaded before then. A figure that's used where it stands
// keeps its own pointer, so the way in is a tab in its corner.

/** Escape closes it from inside too, where what's open is from the same place and has no use for the key itself. */
function listen(win: Window | null, close: () => void, left = 12) {
  try {
    if (!win || !left) return;
    // After anything in there has had its turn with the key.
    win.addEventListener('keydown', e => e.key === 'Escape' && window.setTimeout(() => !e.defaultPrevented && close()));
    const watch = () => {
      for (const frame of win.document.querySelectorAll('iframe')) {
        if (frame.dataset.heard) continue;
        frame.dataset.heard = '';
        listen(frame.contentWindow, close, left - 1);
        frame.addEventListener('load', () => listen(frame.contentWindow, close, left - 1));
      }
    };
    watch();
    new MutationObserver(watch).observe(win.document, { childList: true, subtree: true });
  } catch {
    // From another place, so its keys are its own.
  }
}

export function Opens({ name, src, href, label, apart, children }: { /** What opens, as its title. */ name: string; /** The page to show, in the mode this one is in. */ src: (mode: 'light' | 'dark') => string; /** Where it lives. */ href: string; /** What the tab in the corner says, with no figure. */ label?: string; /** With a label, it's a button where it's put, and not a tab in a corner. */ apart?: boolean; /** The figure, which is all of it there is to press. */ children?: ReactNode }) {
  const tile = useRef<HTMLButtonElement>(null);
  const dark = useDark(tile);
  const container = usePortalContainer();
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [from, setFrom] = useState('50% 50%');
  const change = (next: boolean) => {
    const box = tile.current?.getBoundingClientRect();
    if (next && box) {
      setFrom(`${box.left + box.width / 2}px ${box.top + box.height / 2}px`);
      setReady(false);
    }
    setOpen(next);
  };
  return (
    <Dialog.Root open={open} onOpenChange={change}>
      {label ? (
        <Dialog.Trigger ref={tile} className={`flex h-10 cursor-pointer items-center gap-2.5 border-foreground/20 bg-background pr-3 pl-4 text-[14px] whitespace-nowrap transition-colors hover:bg-(--stock) hover:text-(--on-stock) focus-visible:bg-(--stock) focus-visible:text-(--on-stock) ${apart ? 'border' : 'absolute right-0 bottom-0 z-10 border-t border-l'}`}>
          {label}
          <HugeiconsIcon icon={ArrowExpand01Icon} size={14} aria-hidden="true" />
        </Dialog.Trigger>
      ) : (
        <Dialog.Trigger ref={tile} aria-label={`Open ${name}`} className="group relative block w-full cursor-pointer text-left">
          {children}
          <span aria-hidden="true" className="absolute right-0 bottom-0 grid size-8 place-items-center border-t border-l border-foreground/20 bg-background text-muted-foreground transition-colors group-hover:bg-(--stock) group-hover:text-(--on-stock) group-focus-visible:bg-(--stock) group-focus-visible:text-(--on-stock)">
            <HugeiconsIcon icon={ArrowExpand01Icon} size={14} />
          </span>
        </Dialog.Trigger>
      )}
      <Dialog.Portal container={container}>
        <Dialog.Backdrop className={`${styles.behind} fixed inset-0 z-40 bg-background/85`} />
        <Dialog.Popup className={`${styles.sheet} fixed inset-0 z-50 flex flex-col border-foreground/20 bg-background text-foreground outline-none md:inset-6 md:border lg:inset-x-12 lg:inset-y-8`} style={{ '--from': from } as never}>
          <header className="flex h-14 shrink-0 items-center gap-6 border-b border-foreground/20 pr-2 pl-5">
            <Dialog.Title className={`${serif} min-w-0 truncate [white-space:nowrap]! text-[1.25rem] leading-[1.3]`}>{name}</Dialog.Title>
            <a href={href} target="_blank" rel="noopener noreferrer" className={`${link} ml-auto inline-flex shrink-0 items-center gap-1 text-[14px]`}><span><span className="max-sm:hidden">Open in </span>Design Studio</span> <Out /></a>
            <Dialog.Close aria-label="Close" className="-ml-3 grid size-10 shrink-0 cursor-pointer sm:ml-0 place-items-center text-muted-foreground transition-colors hover:text-foreground">
              <HugeiconsIcon icon={Cancel01Icon} size={18} />
            </Dialog.Close>
          </header>
          <div className={`relative min-h-0 flex-1 ${dots}`}>
            <iframe
              src={src(dark ? 'dark' : 'light')}
              title={name}
              allow="autoplay; fullscreen; clipboard-write; web-share"
              onLoad={e => {
                setReady(true);
                listen(e.currentTarget.contentWindow, () => setOpen(false));
              }}
              className={`absolute inset-0 size-full transition-opacity duration-500 motion-reduce:transition-none ${ready ? '' : 'opacity-0'}`}
            />
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

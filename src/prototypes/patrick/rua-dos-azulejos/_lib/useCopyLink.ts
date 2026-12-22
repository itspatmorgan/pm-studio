import { useState } from 'react';

/** The older way to copy, which browsers inside other apps still allow when they refuse the clipboard. */
function copySelected(text: string) {
  const field = document.createElement('textarea');
  field.value = text;
  field.readOnly = true;
  field.style.cssText = 'position: fixed; top: 0; opacity: 0;';
  const focused = document.activeElement;
  document.body.append(field);
  field.select();
  const isCopied = document.execCommand('copy');
  field.remove();
  if (focused instanceof HTMLElement) focused.focus({ preventScroll: true });
  if (!isCopied) throw new Error('Nothing was copied.');
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    copySelected(text);
  }
}

/** Copies a link, and says how that went so the button and the card can. */
export function useCopyLink(link: string) {
  const [copied, setCopied] = useState<'yes' | 'failed' | null>(null);
  const copy = () =>
    copyText(link).then(
      () => setCopied('yes'),
      () => setCopied('failed'),
    );
  return { copied, copy, reset: () => setCopied(null) };
}

import { useState } from 'react';

/** Copies a link, and says how that went so the button and the card can. */
export function useCopyLink(link: string) {
  const [copied, setCopied] = useState<'yes' | 'failed' | null>(null);
  const copy = () =>
    navigator.clipboard.writeText(link).then(
      () => setCopied('yes'),
      () => setCopied('failed'),
    );
  return { copied, copy, reset: () => setCopied(null) };
}

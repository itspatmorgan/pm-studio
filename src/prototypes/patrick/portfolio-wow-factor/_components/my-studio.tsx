import { useState } from 'react';
import { installationPrompt } from '@/systems/website/components/design-studio';
import { COLUMNS, Go } from './grid';
import { measure, serif } from './book';
import { Knoll } from './knoll';

// Design Studio, the open-source project: what it is in one line and how to have one, everything in it laid out on one
// plate, then what it's like to work with. Building it at Sublime is told in Work.

const SITE = 'https://itspatmorgan.com';

export function DesignStudio() {
  return (
    <div className={`${measure} mt-12 md:mt-20`}>
      <div className={`${COLUMNS} items-end`}>
        <p className={`${serif} max-w-[26ch] text-[1.75rem] leading-[1.15] tracking-[-0.01em] md:col-span-8 md:text-[2.125rem]`}>An open-source studio for prototyping, with every part of the work in one place.</p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 md:col-span-4 md:justify-end">
          <CopyPrompt />
          <Go label="GitHub" href="https://github.com/itspatmorgan/design-studio" />
        </div>
      </div>
      <div className="mt-10 md:mt-16">
        <Knoll />
      </div>
      <figure className={`${COLUMNS} mt-12 items-end md:mt-16`}>
        <blockquote className={`${serif} max-w-[26ch] text-[1.625rem] leading-[1.15] tracking-[-0.01em] md:col-span-8`}>“We have essentially replaced Figma with this at Sublime.”</blockquote>
        <figcaption className="md:col-span-4 md:justify-self-end">
          <a href="https://x.com/JoeSalowitz/status/2114915923283120187" target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-3 text-[13px] leading-tight">
            <img src={`${SITE}/images/profiles/joe.avif`} alt="" className="size-9 rounded-full object-cover" loading="lazy" />
            <span>
              <span className="underline decoration-foreground/25 underline-offset-[3px] group-hover:decoration-foreground">Joe Salowitz</span>
              <span className="block text-muted-foreground">Product Designer at Sublime</span>
            </span>
          </a>
        </figcaption>
      </figure>
    </div>
  );
}

/** Copies the prompt that has a coding agent set up a Design Studio. */
export function CopyPrompt() {
  const [said, setSaid] = useState('');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(installationPrompt);
      setSaid('Copied. Paste it into your agent');
    } catch {
      setSaid("Couldn't copy. Try GitHub");
    }
    window.setTimeout(() => setSaid(''), 2600);
  };
  return (
    <button type="button" onClick={copy} aria-live="polite" className="cursor-pointer rounded-full bg-foreground px-5 py-2.5 text-[14px] text-background transition-opacity hover:opacity-85">
      {said || 'Copy setup prompt'}
    </button>
  );
}

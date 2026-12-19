import { useState } from 'react';
import { installationPrompt } from '@/systems/website/components/design-studio';
import { OpenStudio } from '@/systems/website/components/studio-case';
import { serif } from './book';
import { Go, Item, Plate } from './grid';
import { Reel, Scene } from './reel';
import { studio } from './reels';

// Design Studio in three parts, in the order a visitor asks: whose work it is and what came of it, how it works, and how to
// have one. Each has one thing to look at. The facts are the case study's, and the demos are the product's own, drawn live.

const SITE = 'https://itspatmorgan.com';

const facts = [
  ['My role', 'Sole designer and builder'],
  ['Who uses it', 'Sublime’s product team, about 12 people'],
  ['What they’ve made', 'Hundreds of prototypes, and more each week'],
];

export function DesignStudio() {
  return (
    <>
      <Item
        first
        name="I designed and built it on my own"
        action={{ label: 'Read the case study', href: `${SITE}/work/design-studio` }}
        figure={
          <div>
            <p className={`${serif} max-w-[24ch] text-[1.75rem] leading-[1.15] tracking-[-0.01em] md:text-[2.125rem]`}>“We have essentially replaced Figma with this at Sublime.”</p>
            <a href="https://x.com/JoeSalowitz/status/2114915923283120187" target="_blank" rel="noopener noreferrer" className="group mt-5 inline-flex items-center gap-3 text-[13px] leading-tight">
              <img src={`${SITE}/images/profiles/joe.avif`} alt="" className="size-9 rounded-full object-cover" loading="lazy" />
              <span>
                <span className="underline decoration-foreground/25 underline-offset-[3px] group-hover:decoration-foreground">Joe Salowitz</span>
                <span className="block text-muted-foreground">Product Designer at Sublime</span>
              </span>
            </a>
            <dl className="mt-10 md:mt-12">
              {facts.map(([what, is]) => (
                <div key={what} className="grid gap-x-10 gap-y-1 border-t border-foreground/20 py-3.5 last:border-b md:grid-cols-8 md:items-baseline">
                  <dt className="text-[14px] text-muted-foreground md:col-span-3">{what}</dt>
                  <dd className={`${serif} text-[1.1875rem] leading-snug md:col-span-5`}>{is}</dd>
                </div>
              ))}
            </dl>
          </div>
        }
      >
        Design Studio is where Sublime’s product team and their AI agents prototype together, in code.
      </Item>
      <Reel name="How it works" steps={studio} product="sc ds-landing" href={`${SITE}/design-studio`}>
        AI prototypes were cut off from the product, and product code was slow to try ideas in. This sits between them.
      </Reel>
      <Item
        name="Now it’s open source"
        action={
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <CopyPrompt />
            <Go label="See the code" href="https://github.com/itspatmorgan/design-studio" />
          </div>
        }
        figure={
          <Plate>
            <div className="relative aspect-square overflow-hidden [container-type:inline-size] md:aspect-[5/3]">
              <Scene show={OpenStudio} product="sc ds-landing" square={false} />
            </div>
          </Plate>
        }
      >
        I rebuilt it from scratch so any team can have one. Give your coding agent this prompt and it sets one up.
      </Item>
    </>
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
      setSaid("Couldn't copy. Try See the code");
    }
    window.setTimeout(() => setSaid(''), 2600);
  };
  return (
    <button type="button" onClick={copy} aria-live="polite" className="cursor-pointer rounded-full bg-foreground px-5 py-2.5 text-[14px] text-background transition-opacity hover:opacity-85">
      {said || 'Copy setup prompt'}
    </button>
  );
}

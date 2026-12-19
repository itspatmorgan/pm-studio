import { useState, type ComponentType } from 'react';
import { installationPrompt, StudioDocs, StudioSystems } from '@/systems/website/components/design-studio';
import { GalleryGrowth } from '@/systems/website/components/studio-case';
import { measure } from './book';
import { Detail, Details, link } from './grid';
import { Reel, Scene } from './reel';
import { studio } from './reels';

// Design Studio by what it does: you and your agent at work in it, then three things it keeps for you. The demos are the
// product page's own, drawn live.

const SITE = 'https://itspatmorgan.com';

const square = (show: ComponentType) => (
  <div className="relative aspect-square overflow-hidden">
    <div className="absolute inset-0 [container-type:inline-size]">
      <Scene show={show} product="sc ds-landing" square />
    </div>
  </div>
);

export function StudioFeatures() {
  return (
    <>
      <Reel first name="Design with your agent" steps={studio} product="sc ds-landing" href={`${SITE}/design-studio`}>
        Design Studio is an open source place to prototype in code. I built it for Sublime's product team.{' '}
        <a href={`${SITE}/work/design-studio`} className={`${link} whitespace-nowrap`}>
          Case study →
        </a>
      </Reel>
      <div className={measure}>
        <Details>
          <Detail name="Build with your own system">{square(StudioSystems)}</Detail>
          <Detail name="Keep the thinking with the work">{square(StudioDocs)}</Detail>
          <Detail name="See the whole team’s work">{square(GalleryGrowth)}</Detail>
        </Details>
      </div>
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
      setSaid("Couldn't copy. Use How it works");
    }
    window.setTimeout(() => setSaid(''), 2600);
  };
  return (
    <button type="button" onClick={copy} aria-live="polite" className="cursor-pointer rounded-full bg-foreground px-5 py-2.5 text-[14px] text-background transition-opacity hover:opacity-85">
      {said || 'Copy setup prompt'}
    </button>
  );
}

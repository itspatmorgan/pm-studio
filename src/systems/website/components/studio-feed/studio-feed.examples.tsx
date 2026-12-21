import { StudioFeedRow, StudioFeedVisual } from './studio-feed';
const studio = 'https://studio.itspatmorgan.com';
export const Row = () => (
  <div className="w-full max-w-5xl">
    <StudioFeedRow
      items={[
        { id: 'pattern-engine', title: 'Pattern Engine', line: 'Tool for Unknown Arts', href: `${studio}/prototypes/vjwrvf5t8z1cbwy3/artifacts/tc3b4fm8y98jv6nx`, drawing: 'pattern-engine' },
        { id: 'pixel-wave', title: 'Pixel Wave', line: 'Type study', href: `${studio}/systems/v4576ka1mbpbqdp1/components/pixel-wave-text`, drawing: 'pixel-wave' },
        { id: 'pixel-mark', title: 'Pixel Mark', line: 'Identity', href: `${studio}/systems/v4576ka1mbpbqdp1/components/logo`, drawing: 'pixel-mark' },
      ]}
    />
  </div>
);
export const LargeFrame = () => (
  <div className="relative aspect-[1200/630] w-full max-w-3xl overflow-hidden rounded-xl border border-border">
    <StudioFeedVisual item={{ id: 'pixel-wave', title: 'Pixel Wave', line: 'Type study', href: studio, drawing: 'pixel-wave' }} large />
  </div>
);

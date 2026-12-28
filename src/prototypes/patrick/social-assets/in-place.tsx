/** @studio-id djqjxgtbvv6tzmnf */
import { useState, type ComponentType } from 'react';
import { patrick } from '@/systems/uads/components/portrait';
import { small } from '@/systems/uads/components/type';
import LinkedIn1 from './linkedin/banner/v01';
import LinkedIn2 from './linkedin/banner/v02';
import LinkedIn3 from './linkedin/banner/v03';
import LinkedIn4 from './linkedin/banner/v04';
import Studio1 from './linkedin/design-studio-card/v01';
import Studio2 from './linkedin/design-studio-card/v02';
import Newsletter1 from './linkedin/newsletter-card/v01';
import Newsletter2 from './linkedin/newsletter-card/v02';
import Website1 from './linkedin/website-card/v01';
import Website2 from './linkedin/website-card/v02';
import X1 from './x/header/v01';
import X2 from './x/header/v02';
import X3 from './x/header/v03';
import X4 from './x/header/v04';

// The pictures where they'll be seen: under the profile photo and at the size each site shows them. It draws only what sits
// around them, in the sites' own light colors, from Patrick's profiles on 2026-12-28.

const banners = [
  { name: 'Plan to wings', linkedin: LinkedIn1, x: X1 },
  { name: 'At night', linkedin: LinkedIn2, x: X2 },
  { name: 'One feather', linkedin: LinkedIn3, x: X3 },
  { name: 'Two in flight', linkedin: LinkedIn4, x: X4 },
];
const cards = [
  { name: 'Drawings', set: [Website1, Studio1, Newsletter1] },
  { name: 'The real thing', set: [Website2, Studio2, Newsletter2] },
];
const LINKS = [
  ['My website', 'itspatmorgan.com'],
  ['Design Studio', 'itspatmorgan.com'],
  ['Unknown Arts', 'unknownarts.co'],
];

function Choose({ label, names, at, set }: { label: string; names: string[]; at: number; set: (i: number) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-2">
      <span className={`${small} w-16`}>{label}</span>
      {names.map((n, i) => (
        <button key={n} type="button" aria-pressed={i === at} onClick={() => set(i)} className="border border-(--line) px-3 py-1.5 text-[14px] transition-colors hover:bg-(--stock) hover:text-(--on-stock) aria-pressed:bg-(--stock) aria-pressed:text-(--on-stock)">{n}</button>
      ))}
    </div>
  );
}

function Photo({ size, ring, left, top }: { size: number; ring: number; left: number; top: number }) {
  return <img src={patrick} alt="" className="absolute rounded-full bg-white object-cover" style={{ width: size, height: size, left, top, border: `${ring}px solid #fff` }} />;
}

function LinkedInProfile({ Banner, set, phone }: { Banner: ComponentType; set: ComponentType[]; phone?: boolean }) {
  return (
    <div className="w-full bg-[#f4f2ee] font-[system-ui,sans-serif] text-[#191919]">
      <div className={`relative overflow-hidden bg-white ${phone ? '' : 'rounded-lg border border-[#dfdeda]'}`}>
        <Banner />
        <Photo {...(phone ? { size: 104, ring: 3, left: 16, top: 38 } : { size: 160, ring: 4, left: 24, top: 102 })} />
        <div className={phone ? 'px-4 pt-[56px] pb-5' : 'px-6 pt-[80px] pb-6'}>
          <p className={`font-semibold ${phone ? 'text-[20px]' : 'text-[24px]'}`}>Patrick Morgan</p>
        </div>
      </div>
      <div className={`mt-2 overflow-hidden bg-white ${phone ? 'p-4' : 'rounded-lg border border-[#dfdeda] p-6'}`}>
        <p className="mb-3 text-[20px] font-semibold">Featured</p>
        <div className="flex gap-3.5 overflow-x-auto [scrollbar-width:none]">
          {set.map((Card, i) => (
            <div key={i} className={`shrink-0 overflow-hidden rounded-lg border border-[#dfdeda] bg-[#f4f2ee] ${phone ? 'w-[290px]' : 'w-[364px]'}`}>
              <p className="bg-white px-3 py-2.5 text-[12px] text-[#666]">Link</p>
              <Card />
              <div className="px-3 py-2">
                <p className="text-[14px] font-semibold">{LINKS[i][0]}</p>
                <p className="text-[12px] text-[#666]">{LINKS[i][1]}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function XProfile({ Banner, phone }: { Banner: ComponentType; phone?: boolean }) {
  return (
    <div className="relative w-full overflow-hidden border-x border-[#eff3f4] bg-white font-[system-ui,sans-serif] text-[#0f1419]">
      <Banner />
      <Photo {...(phone ? { size: 88, ring: 4, left: 12, top: 88 } : { size: 142, ring: 4, left: 12, top: 129 })} />
      <div className={phone ? 'px-4 pt-14 pb-5' : 'px-4 pt-20 pb-5'}>
        <p className="text-[20px] font-[800]">Patrick Morgan</p>
        <p className="text-[15px] text-[#536471]">@itspatmorgan</p>
      </div>
    </div>
  );
}

export default function InPlace() {
  const [banner, setBanner] = useState(0);
  const [card, setCard] = useState(0);
  const { linkedin, x } = banners[banner];
  const { set } = cards[card];
  return (
    <main className="min-h-screen bg-background px-5 py-10 text-foreground md:px-12">
      <div className="mb-10 grid gap-3">
        <Choose label="Banner" names={banners.map(b => b.name)} at={banner} set={setBanner} />
        <Choose label="Cards" names={cards.map(c => c.name)} at={card} set={setCard} />
      </div>
      <div className="flex flex-wrap items-start gap-x-14 gap-y-12">
        {/* A phone has no room for these two at their real size. */}
        <section className="hidden w-full max-w-[804px] md:block"><h2 className={`${small} mb-3`}>LinkedIn</h2><LinkedInProfile Banner={linkedin} set={set} /></section>
        <section className="w-full max-w-[390px]"><h2 className={`${small} mb-3`}>LinkedIn on a phone</h2><LinkedInProfile Banner={linkedin} set={set} phone /></section>
        <section className="hidden w-full max-w-[600px] md:block"><h2 className={`${small} mb-3`}>X</h2><XProfile Banner={x} /></section>
        <section className="w-full max-w-[390px]"><h2 className={`${small} mb-3`}>X on a phone</h2><XProfile Banner={x} phone /></section>
      </div>
    </main>
  );
}

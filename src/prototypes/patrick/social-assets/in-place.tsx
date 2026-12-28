/** @studio-id djqjxgtbvv6tzmnf */
import { useState, type ComponentType } from 'react';
import { patrick } from '@/systems/uads/components/portrait';
import { small } from '@/systems/uads/components/type';
import LinkedIn16 from './linkedin/banner/v16';
import LinkedIn18 from './linkedin/banner/v18';
import LinkedIn19 from './linkedin/banner/v19';
import LinkedIn20 from './linkedin/banner/v20';
import LinkedIn21 from './linkedin/banner/v21';
import LinkedIn22 from './linkedin/banner/v22';
import Studio5 from './linkedin/design-studio-card/v05';
import Newsletter9 from './linkedin/newsletter-card/v09';
import Website6 from './linkedin/website-card/v06';
import X16 from './x/header/v16';
import X18 from './x/header/v18';
import X19 from './x/header/v19';
import X20 from './x/header/v20';
import X21 from './x/header/v21';
import X22 from './x/header/v22';

// The pictures still in the running, where they'll be seen: under the profile photo and at the size each site shows them. It draws
// only what sits around them, in the sites' own light colors, from Patrick's profiles on 2026-12-28.

const banners = [
  { name: 'v18 Ruled to ribbon', linkedin: LinkedIn18, x: X18 },
  { name: 'v21 Ribbon on sand', linkedin: LinkedIn21, x: X21 },
  { name: 'v22 Ribbon at night', linkedin: LinkedIn22, x: X22 },
  { name: 'v19 The mark', linkedin: LinkedIn19, x: X19 },
  { name: 'v20 The mark, loosening', linkedin: LinkedIn20, x: X20 },
  { name: 'v16 Crossfade', linkedin: LinkedIn16, x: X16 },
];
// The cards are final for now.
const cards = [Website6, Studio5, Newsletter9];
const LINKS = [
  ['My website', 'itspatmorgan.com'],
  ['Design Studio', 'itspatmorgan.com'],
  ['Unknown Arts', 'unknownarts.com'],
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
  const { linkedin, x } = banners[banner];
  return (
    <main className="min-h-screen bg-background px-5 py-20 text-foreground md:px-12">
      <div className="mb-10 grid gap-3">
        <Choose label="Banner" names={banners.map(b => b.name)} at={banner} set={setBanner} />
      </div>
      <div className="flex flex-wrap items-start gap-x-14 gap-y-12">
        {/* A phone has no room for these two at their real size. */}
        <section className="hidden w-full max-w-[804px] md:block"><h2 className={`${small} mb-3`}>LinkedIn</h2><LinkedInProfile Banner={linkedin} set={cards} /></section>
        <section className="w-full max-w-[390px]"><h2 className={`${small} mb-3`}>LinkedIn on a phone</h2><LinkedInProfile Banner={linkedin} set={cards} phone /></section>
        <section className="hidden w-full max-w-[600px] md:block"><h2 className={`${small} mb-3`}>X</h2><XProfile Banner={x} /></section>
        <section className="w-full max-w-[390px]"><h2 className={`${small} mb-3`}>X on a phone</h2><XProfile Banner={x} phone /></section>
      </div>
    </main>
  );
}

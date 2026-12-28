import { Frame, type FormatId } from '@module/visuals';
import { EssayArt } from '@/systems/uads/components/essay-timeline';
import { usePublishedEssays } from '@/systems/uads/components/published-essays';
import { paper } from './Banner';

// The newest essays' own art as a wall of plates, no pattern twice, on the sand the newsletter's card is on. Columns are hung at
// different heights so it runs past every edge and nothing depends on where a site crops it.

const WIDE = 214;
const GAP = 16;

export function Plates({ format }: { format: FormatId }) {
  const essays = usePublishedEssays().filter((e, i, all) => all.findIndex(o => o.pattern === e.pattern) === i);
  return (
    <Frame format={format} style={{ background: paper('sand').bg }}>
      <div inert className="absolute top-0 flex" style={{ left: -20, gap: GAP }}>
        {Array.from({ length: 7 }, (_, c) => (
          <div key={c} className="grid shrink-0 content-start" style={{ width: WIDE, gap: GAP, marginTop: [-190, -74, -232, -120, -40, -205, -96][c] }}>
            {[0, 1, 2].map(r => {
              const e = essays[(c * 3 + r * 5) % essays.length];
              return e && <EssayArt key={r} essay={e} dark={(c + r * 2) % 4 === 1} className="border border-[#4a3726]/45" />;
            })}
          </div>
        ))}
      </div>
    </Frame>
  );
}

import { Frame, type FormatId } from '@module/visuals';
import homepage from '../assets/homepage.webp';
import inbox from '../assets/design-studio.jpg';
import { paper } from './Banner';
import { Post } from './Post';
import { Texture } from './Texture';
import { Window } from './Window';

// The three real things the cards open, side by side on the site's hatched ground: his site, Design Studio and the newsletter.
export function RealWork({ format }: { format: FormatId }) {
  return (
    <Frame format={format} style={{ background: paper('sand').bg }}>
      <div inert className="absolute inset-0">
        <Texture hatch="diagonal" on="sand" className="absolute inset-0" />
        {[
          { left: '27.1%', top: 64, what: <img src={homepage} alt="" className="block w-full" /> },
          { left: '52.8%', top: 128, what: <img src={inbox} alt="" className="block w-full" /> },
          { left: '78.4%', top: 40, what: <Post /> },
        ].map(({ left, top, what }) => (
          <div key={left} className="absolute h-[700px] w-[23.6%] overflow-hidden border border-[#4a3726]/45 bg-[#faf8f4]" style={{ left, top }}>
            <Window className="top-0 left-0 w-[1000px] origin-top-left scale-[0.62]">{what}</Window>
          </div>
        ))}
      </div>
    </Frame>
  );
}

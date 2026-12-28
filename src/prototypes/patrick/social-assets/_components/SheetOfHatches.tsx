import { Frame, type FormatId } from '@module/visuals';
import type { Hatch } from '@/systems/uads/components/hatch';
import { paper } from './Banner';
import { Texture } from './Texture';

// The site's textures as one ruled sheet, a panel each, the way an architect keys a drawing. Two panels are plain sand and one is left open.
const PANELS: { x: number; y: number; w: number; h: number; is?: Hatch | 'sand' }[] = [
  { x: 0, y: 0, w: 3, h: 4, is: 'ruled' },
  { x: 3, y: 0, w: 2, h: 2, is: 'sand' },
  { x: 3, y: 2, w: 2, h: 2, is: 'dots' },
  { x: 5, y: 0, w: 4, h: 4, is: 'diagonal' },
  { x: 9, y: 0, w: 3, h: 1 },
  { x: 9, y: 1, w: 3, h: 3, is: 'grid' },
  { x: 12, y: 0, w: 2, h: 3, is: 'plumes' },
  { x: 12, y: 3, w: 4, h: 1, is: 'sand' },
  { x: 14, y: 0, w: 2, h: 3, is: 'cross' },
];

export function SheetOfHatches({ format }: { format: FormatId }) {
  const sheet = paper('paper');
  return (
    <Frame format={format} style={{ background: sheet.bg }}>
      {PANELS.map(({ x, y, w, h, is }) => (
        <div key={`${x},${y}`} className="absolute border-r border-b border-[#4a3726]/55" style={{ left: `${x * 6.25}%`, top: `${y * 25}%`, width: `${w * 6.25}%`, height: `${h * 25}%`, background: is === 'sand' ? sheet.stock : undefined }}>
          {is && is !== 'sand' && <Texture hatch={is} on="paper" className="size-full" />}
        </div>
      ))}
    </Frame>
  );
}

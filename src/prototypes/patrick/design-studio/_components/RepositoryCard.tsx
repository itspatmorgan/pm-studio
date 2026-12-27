import { Frame, type FormatId } from '@module/visuals';
import { Still } from '@/systems/uads/components/theme-hooks';
import { serif, statement } from '@/systems/uads/components/type';
import { MarkWindow } from './MarkWindow';

// The picture GitHub shows when the repository is shared, and at a link preview's size the one a studio of anyone's shows until it has its own: the product's name and what it is, set as its page sets them, beside its mark,
// made from the thread its page opens with. Both keep well away from the edges, since apps crop them.

export const THREAD = { pattern: 'harmonograph', seed: 522, settings: { weight: 0.6, ink: 0.55 } };
/** UADS's two stocks and two inks, held here because the picture is one file for light and dark. */
const COLORS = {
  paper: { card: 'bg-[#faf8f4] text-[#1b1510]', quiet: 'text-[#4a3726]', mark: '#1b1510', thread: '#dccbad' },
  sand: { card: 'bg-[#dccbad] text-[#1b1510]', quiet: 'text-[#4a3726]', mark: '#1b1510', thread: '#dccbad' },
  night: { card: 'bg-[#110d0a] text-[#f4eee4]', quiet: 'text-[#dccbad]', mark: '#dccbad', thread: '#4a3726' },
};

export function RepositoryCard({ on, format = 'repository-card' }: { on: keyof typeof COLORS; format?: FormatId }) {
  const wide = format === 'repository-card';
  const { card, quiet, mark, thread } = COLORS[on];
  return (
    <Frame format={format} className={card}>
      <div className={`flex h-full items-center justify-between ${wide ? 'p-20' : 'p-16'}`}>
        <div className="w-[620px] self-end pb-4">
          <p className={`${statement} -ml-[0.03em] text-[6.25rem] leading-[1.06] whitespace-nowrap`}>Design Studio</p>
          <p className={`${serif} mt-6 text-[1.8125rem] leading-[1.35] [text-box:trim-end_cap_alphabetic] ${quiet}`}>An open-source prototype sandbox for designers and product managers who build with agents.</p>
        </div>
        <Still value><MarkWindow size={wide ? 448 : 420} ground={mark} ink={thread} art={THREAD} /></Still>
      </div>
    </Frame>
  );
}

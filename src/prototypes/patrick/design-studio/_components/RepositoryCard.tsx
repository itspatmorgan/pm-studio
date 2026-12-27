import { Frame } from '@module/visuals';
import { Still } from '@/systems/uads/components/theme-hooks';
import { serif, statement } from '@/systems/uads/components/type';
import { MarkWindow } from './MarkWindow';

// The picture GitHub shows when the repository is shared: the product's name and what it is, set as its page sets them, beside its mark, made
// from the thread its page opens with. The words end level with the mark, and both keep 80px from the edges, since apps crop them.

const THREAD = { pattern: 'harmonograph', seed: 522, settings: { weight: 0.6, ink: 0.55 } };
/** UADS's two stocks and two inks, held here because the picture is one file for light and dark. */
const COLORS = {
  paper: { card: 'bg-[#faf8f4] text-[#1b1510]', quiet: 'text-[#4a3726]', mark: '#1b1510', thread: '#dccbad' },
  sand: { card: 'bg-[#dccbad] text-[#1b1510]', quiet: 'text-[#4a3726]', mark: '#1b1510', thread: '#dccbad' },
  night: { card: 'bg-[#110d0a] text-[#f4eee4]', quiet: 'text-[#dccbad]', mark: '#dccbad', thread: '#4a3726' },
};

export function RepositoryCard({ on }: { on: keyof typeof COLORS }) {
  const { card, quiet, mark, thread } = COLORS[on];
  return (
    <Frame format="repository-card" className={card}>
      <div className="flex h-full items-center justify-between p-20">
        <div className="w-[620px] self-end pb-4">
          <p className={`${statement} -ml-[0.03em] text-[6.25rem] leading-[1.06] whitespace-nowrap`}>Design Studio</p>
          <p className={`${serif} mt-6 text-[1.8125rem] leading-[1.35] [text-box:trim-end_cap_alphabetic] ${quiet}`}>An open-source prototype sandbox for designers and product managers who build with agents.</p>
        </div>
        <Still value><MarkWindow size={448} ground={mark} ink={thread} art={THREAD} /></Still>
      </div>
    </Frame>
  );
}

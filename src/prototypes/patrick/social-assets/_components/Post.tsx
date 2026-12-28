import { patrick } from '@/systems/uads/components/portrait';
import { monthOf } from '@/systems/uads/components/essay-timeline';
import { UAMark } from '@/systems/uads/components/mark';
import { usePublishedEssays } from '@/systems/uads/components/published-essays';
import { serif, statement } from '@/systems/uads/components/type';

// An issue of the newsletter, open at the top to be read. The title, the line and the date are the essay's own, and the words under
// them are how it begins. Set large, since the card is shown at a third of its size.

/** The issues it can open at, each with how it begins. */
const ISSUES = {
  'ai-needs-a-plan': [
    'The most misleading AI demo is the one-shot.',
    'You know the kind by now: someone types a single prompt, waves a magic wand, and a finished app pops out the other side. It’s impressive, no doubt. But it’s also not how my best work with agents happens.',
  ],
  'your-instructions-now-run-like-code': [
    'Ray Kroc’s genius wasn’t the hamburger.',
    'When he built McDonald’s into a global franchise in the 1950s and 60s, his real innovation was the system.',
  ],
  'curate-your-context': [
    'Your AI is only as good as the context you give it.',
    'Too little context and it guesses wildly. Too much and it drowns in noise. But get it just right and suddenly the work hits the mark.',
  ],
  'build-a-design-os': [
    'Recently, I shared a video walkthrough of an AI-assisted design environment I’ve been building for my team at Sublime.',
    'AI has made it easier than ever for designers to create working software. But teams still lack good ways to get ongoing leverage from that work.',
  ],
};

export function Post({ issue = 'ai-needs-a-plan' }: { issue?: keyof typeof ISSUES }) {
  const essay = usePublishedEssays().find(e => e.slug === issue);
  if (!essay) return null;
  return (
    <div className="text-[#1b1510]">
      <div className="flex h-[62px] items-center gap-3.5 border-b border-[#4a3726]/30 px-9">
        <UAMark color="#1b1510" height={22} />
        <span className={`${serif} text-[24px] leading-none`}>Unknown Arts</span>
      </div>
      <div className="w-[600px] px-9 pt-8">
        <p className={`${statement} -ml-[0.03em] text-[64px] leading-[1.06]`}>{essay.title}</p>
        <p className={`${serif} mt-4 text-[27px] leading-[1.3] italic`}>{essay.about}</p>
        <div className="mt-5 flex items-center gap-3 border-b border-[#4a3726]/30 pb-5 text-[19px] text-[#4a3726]">
          <img src={patrick} alt="" className="size-10 rounded-full object-cover" />
          Patrick Morgan · {monthOf(essay.date)}
        </div>
        <div className={`${serif} mt-5 grid gap-4 text-[27px] leading-[1.42]`}>{ISSUES[issue].map(p => <p key={p}>{p}</p>)}</div>
      </div>
    </div>
  );
}

/** @studio-id y44pwff55dtbfy2p */
import { Stage, defineVisual } from '@module/visuals';
import { Quote } from '@/systems/uads/components/case-study';
import { link } from '@/systems/uads/components/type';
import { GitMergeIcon, HugeiconsIcon, Tick02Icon } from '@/systems/uads/libraries/icons';

// Joe's words under the scope slide, then his own pull request going in, set in Paper as the case study sets them.
export const visual = defineVisual({ format: 'scene', type: 'case-study-scene', status: 'selected', live: 'itspatmorgan.com/work/design-studio' });

export default function View() {
  return (
    <Stage format='scene' className='bg-background'>
      <div className='mx-auto w-full max-w-[880px] px-10 pb-16'>
        <Quote by={<>Joe Salowitz, Product Designer at Sublime, <a href='https://x.com/JoeSalowitz/status/2114915923283120187' target='_blank' rel='noopener noreferrer' className={link}>on X</a></>}>“This isn’t just some little side project y’all — we have essentially replaced Figma with this at Sublime.”</Quote>
        <ol aria-label="Joe's pull request to Design Studio" className='mt-8 text-[15px] text-muted-foreground'>
          <li className='flex items-center gap-3 border-t border-(--line) py-3.5'><HugeiconsIcon icon={Tick02Icon} size={16} aria-hidden='true' className='text-foreground' /><span><b className='font-medium text-foreground'>github-actions</b> bot approved these changes</span></li>
          <li className='flex items-center gap-3 border-y border-(--line) py-3.5'><HugeiconsIcon icon={GitMergeIcon} size={16} aria-hidden='true' className='text-foreground' /><span><b className='font-medium text-foreground'>joesalowitz</b> enabled auto-merge (squash)</span></li>
        </ol>
      </div>
    </Stage>
  );
}

/** @studio-id f1thybrf818zg9zd */
import { Frame, StoryScenes, defineStory, defineVisual, type Scenes } from '@module/visuals';
import { TourHost } from '@/systems/uads/components/case-study';

// The case study as the new site's Work page tells it: the same words, in the same order.
export const visual = defineVisual({ format: 'storyboard', type: 'storyboard', still: 9 });

export const story = defineStory({
  title: 'Giving a security agent the right amount of control',
  line: 'I lead design for ADÉ, Sublime’s agent that writes detection rules to address missed threats.',
  moments: [
    { scene: 'auto-accepted', title: 'An agent that closes the gap a missed threat leaves', line: 'When a threat slips past, ADÉ writes the rule that catches it next time.' },
    { scene: 'hero', title: 'What it hands a team: a rule, ready to review', line: 'The rule in plain words, the code behind it, and how it scored on real email.' },
    { scene: 'missed-threats', title: 'Before, each missed threat waited on an engineer', line: 'Someone wrote and tested each rule by hand, so a fix took days or weeks.' },
    { scene: 'readable-rules', title: 'So we bet on rules people can read, not a black box', line: 'Other vendors update a central model. ADÉ writes a rule each team can read, edit and turn off.' },
    { scene: 'starts-at-the-threat', title: 'It starts where the team already finds the threat', line: 'One click beside the verdict starts a job, and its page shows each step ADÉ takes.' },
    { scene: 'preview-before-live', title: 'Every rule proves itself before it goes live', line: 'ADÉ replays 14 days of email and shows what the rule catches and what it would wrongly block.' },
    { scene: 'team-control', title: 'Each team decides how much ADÉ does on its own', line: 'A team sets when ADÉ starts a job and the score a rule needs to go live.' },
    { scene: 'under-2-hours', title: 'Now a missed threat gets a rule in under 2 hours', line: 'A fix that took an engineer days or weeks arrives as a rule ready to accept.' },
  ],
});

const scenes = import.meta.glob<Scenes[string]>(['../*/v*.tsx', '!../storyboard/*'], { eager: true });

export default function AdeStoryboard() {
  return (
    <Frame format={visual.format} className='bg-background text-foreground'>
      <StoryScenes format={visual.format} story={story} scenes={scenes} steps={TourHost.Provider} />
    </Frame>
  );
}

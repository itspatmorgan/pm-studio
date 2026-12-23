import { TourUnder } from '@unknown-arts/kit/case-study/scene';

// The case studies' controls under a stage (TourUnder in case-study/scene.tsx), for demos on this page that run their own steps:
// the caption on the left, then a segment per step that fills while it plays, and the play, pause or replay button. Without a caption
// the controls sit alone at the right. Where a slide tells the story around the demo, the slide shows them instead.

type Props = {
  title: string;
  caption?: string;
  steps: { label: string; ms: number }[];
  current: number;
  /** Every step has played (the bar shows them all filled, and the button replays). */
  done: boolean;
  playing: boolean;
  /** Changes whenever the current step starts over, so its segment refills from empty. */
  cut: number;
  reduced: boolean;
  onJump: (i: number) => void;
  onToggle: () => void;
};

export default function StepBar({ title, caption, steps, current, done, playing, cut, reduced, onJump, onToggle }: Props) {
  return <TourUnder tour={{
    title, caption, steps: steps.map(s => ({ caption: s.label, ms: s.ms })), current, complete: done, cut: String(cut), running: playing,
    button: reduced ? null : done ? 'replay' : playing ? 'pause' : 'play', jump: onJump, press: onToggle,
  }} />;
}

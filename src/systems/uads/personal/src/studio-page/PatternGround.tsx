import { PatternArt } from '@unknown-arts/kit/pattern-engine/PatternArt';
import type { PatternVisual } from '@unknown-arts/kit/pattern-engine/visual';
import './studio-page.css';

// A live drawing from Pattern Engine on the page's own paper, in the brand's brown, sand at night. It answers the pointer, draws only
// while it's on screen, and holds still when less motion is asked for. It fills what it's in.
const inks = { light: { bg: '#faf8f4', ink: '#4a3726' }, dark: { bg: '#110d0a', ink: '#dccbad' } };
type Art = Pick<PatternVisual, 'pattern' | 'seed' | 'settings'>;

export default function PatternGround({ className = '', ...art }: Art & { className?: string }) {
  return <div className={`sg-ground ${className}`} aria-hidden="true"><PatternArt visual={art} colors={inks} fps={30} /></div>;
}

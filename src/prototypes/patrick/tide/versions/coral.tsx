/** @studio-id 7n3vkt9f5bwm8rce */
import { Tide } from '../_components/Tide';

const look = { style: 'cut', waves: 9, swell: 1.3, water: '#c8402a', paper: '#fbe3cf', night: '#3a1020', sun: '#f7b538' } as const;

export default function Coral() {
  return <Tide hour={18.6} look={look} />;
}

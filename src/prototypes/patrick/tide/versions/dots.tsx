/** @studio-id 9t5wq3n7r4kbv2mx */
import { Tide } from '../_components/Tide';

const look = { style: 'dots', water: '#0f6b54', paper: '#f1efdf', sun: '#f2b134', waves: 26, swell: 1.2 } as const;

export default function Dots() {
  return <Tide hour={16.5} look={look} />;
}

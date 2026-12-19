/** @studio-id 8m6rfc3t2kwv9nya */
import { Tide } from '../_components/Tide';

const look = { waves: 10, swell: 0.6, type: 0.72, water: '#4a3726', paper: '#e6d8bd', sun: '#b5532a' } as const;

export default function LowWater() {
  return <Tide hour={16.1} look={look} />;
}

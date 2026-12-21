/** @studio-id 1q4hbz7x5gdj6msk */
import { Tide } from '../_components/Tide';

const look = { style: 'dots', water: '#3557d6', waves: 20, swell: 2 } as const;

export default function NightSwim() {
  return <Tide hour={22.3} look={look} />;
}

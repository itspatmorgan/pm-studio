/** @studio-id 4hz8d2c6ypxg1jqa */
import { Tide } from '../_components/Tide';

const look = { waves: 40, swell: 3.2, wind: 1.1, water: '#1b1510' } as const;

export default function Storm() {
  return <Tide hour={13.7} look={look} />;
}

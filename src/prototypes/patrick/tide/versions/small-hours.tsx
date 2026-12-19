/** @studio-id 5x1jgy6s9dhz4pqb */
import { Tide } from '../_components/Tide';

const look = { waves: 14, swell: 1.4 } as const;

export default function SmallHours() {
  return <Tide hour={2.4} look={look} />;
}

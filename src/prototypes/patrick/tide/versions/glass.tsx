/** @studio-id 3y9pnw2v8ctr5fxe */
import { Tide } from '../_components/Tide';

const look = { waves: 48, swell: 0.25, wind: 0, water: '#0b7285', paper: '#e9f2f1', sun: '#ff7a45' } as const;

export default function Glass() {
  return <Tide hour={11.1} look={look} />;
}

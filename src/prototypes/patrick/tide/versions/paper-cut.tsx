/** @studio-id 2c8bw61t2dxskh9v */
import { Tide } from '../_components/Tide';

const look = { style: 'cut', waves: 7, swell: 1.7 } as const;

export default function PaperCut() {
  return <Tide hour={9.2} look={look} />;
}

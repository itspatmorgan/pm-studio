/** @studio-id cnt1czat9xm2znfm */
import { useDialKit } from '@module/dialkit';
import { calm, Tide, type Style } from './_components/Tide';

export default function TideClock() {
  const sea = useDialKit('Sea', {
    style: { type: 'select', options: ['lines', 'cut', 'dots'], default: 'lines' },
    water: '#2148c7',
    waves: [22, 4, 48, 1],
    swell: [1, 0, 4, 0.05],
    wind: [0.25, 0, 1.5, 0.05],
    type: [1, 0.5, 1.2, 0.01],
  });
  return <Tide look={{ ...calm, ...sea, style: sea.style as Style }} />;
}

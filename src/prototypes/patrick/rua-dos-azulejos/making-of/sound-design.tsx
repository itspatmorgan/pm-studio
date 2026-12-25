/** @studio-id c27fcchhr1jqxt8t */
import { useSearchParams } from '@module/prototypes';
import { SoundApp } from '../_components/SoundApp';

export default function SoundView() {
  // Shown inside another site, it's there to be tried, so nothing moved here is kept.
  return <SoundApp trying={useSearchParams().get('studio-frame') === 'alone'} />;
}

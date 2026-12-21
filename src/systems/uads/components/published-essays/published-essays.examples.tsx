import { EssaysProvider, EssayTimeline } from '../essay-timeline';
import { usePublishedEssays } from './';

/** Every essay the site has published, on the timeline. */
export const OnTheTimeline = () => <EssaysProvider essays={usePublishedEssays()}><div className="w-full pt-16"><EssayTimeline /></div></EssaysProvider>;

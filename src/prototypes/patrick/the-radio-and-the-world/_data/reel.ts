import looks from '../hosted-media/found/looks.mp4';
import reel from '../hosted-media/found/reel.mp4';

/** The film you move through: two shots from each place, in the order Patrick lived in them, each one section of the song long. */
export const REEL = { src: reel, seconds: 62.875 };
/** What it keeps returning to: six people, each looking back at whoever held the camera, each two bars long. */
export const LOOKS = { src: looks, seconds: 31.625 };

/** The places along the reel, by the section each starts at. Every shot's source and licence is in sources.md. */
export const PLACES = [
  { name: 'Chicago', year: '1933', section: 0 },
  { name: 'New York', year: '1944', section: 2 },
  { name: 'California', year: '1950s', section: 4 },
];

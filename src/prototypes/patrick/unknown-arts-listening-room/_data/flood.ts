import film from '../hosted-media/found/verse-chorus.mp4';

/** Four bars of the song. */
export const SECTION = 10.43537;
/** The first verse, the lines before the chorus, and the first chorus: six sections. */
export const LOOP = SECTION * 6;
export const HOLDS_AT = SECTION * 3;
export const FLOODS_AT = SECTION * 4;
/** The film is cut to the same six sections, and to every bar in the chorus. Sources are in sources.md. */
export const FILM = { src: film, seconds: 63.1667 };

/** Patrick's words. Nothing is sung, so where they fall is a reading of the music. */
export const LINES: { from: number; to: number; lines: string[] }[] = [
  { from: 1, to: 8.6, lines: ['Somewhere deep within the ocean of my memories'] },
  { from: 11.2, to: 19, lines: ['There’s a message in a bottle full of broken dreams'] },
  { from: 21.4, to: 25.8, lines: ['Waiting on the day when it will wash ashore for me'] },
  { from: 26.4, to: 30.4, lines: ['Bringing me some peace of mind'] },
  { from: 31.8, to: 36, lines: ['Since everything I’ve done', 'And everything I do'] },
  { from: 36.6, to: 41.2, lines: ['Seems to find a way', 'To bring me back to you'] },
  { from: 42, to: 46.6, lines: ['And it all comes back to you in the end'] },
  { from: 47.2, to: 51.8, lines: ['All my biggest hopes and dreams'] },
  { from: 52.4, to: 56.8, lines: ['The pain and all my insecurities'] },
  { from: 57.4, to: 62, lines: ['They all comes back to you, baby'] },
];

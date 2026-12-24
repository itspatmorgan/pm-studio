// Patrick's words for Ocean of Memories. The song has no voice, so they are shown, as a silent film shows its titles.
// Each card says when it comes up and goes, in seconds of the song. A section of the song is 10.435 seconds (four bars at 92).
export type Card = { from: number; to: number; lines: string[] };

export const CARDS: Card[] = [
  { from: 0.8, to: 6.2, lines: ['Somewhere deep within the ocean of my memories'] },
  { from: 11.2, to: 16.6, lines: ['There’s a message in a bottle full of broken dreams'] },
  { from: 21.6, to: 27, lines: ['Waiting on the day when it will wash ashore for me'] },
  { from: 32.1, to: 37.5, lines: ['Bringing me some peace of mind'] },
  { from: 42.5, to: 48.4, lines: ['Since everything I’ve done', 'And everything I do'] },
  { from: 52.9, to: 61.6, lines: ['Seems to find a way', 'To bring me back to you'] },
];

/** The first minute of the song, which is what the proof plays: six sections. */
export const SECTION = 10.43537;
export const LOOP = SECTION * 6;
/** From here to the end of the minute the song says where everything leads, and the film gives in to it. */
export const RETURNS_AT = SECTION * 5;

import above from '../hosted-media/board/above.jpg';
import all from '../hosted-media/board/all.jpg';
import chicago from '../hosted-media/board/chicago.jpg';
import close from '../hosted-media/board/close.jpg';
import door from '../hosted-media/board/door.jpg';
import embrace from '../hosted-media/board/embrace.jpg';
import far from '../hosted-media/board/far.jpg';
import fire from '../hosted-media/board/fire.jpg';
import grass from '../hosted-media/board/grass.jpg';
import headlights from '../hosted-media/board/headlights.jpg';
import here from '../hosted-media/board/here.jpg';
import kiss from '../hosted-media/board/kiss.jpg';
import laugh from '../hosted-media/board/laugh.jpg';
import losangeles from '../hosted-media/board/losangeles.jpg';
import newyork from '../hosted-media/board/newyork.jpg';
import nightcar from '../hosted-media/board/nightcar.jpg';
import pickup from '../hosted-media/board/pickup.jpg';
import road from '../hosted-media/board/road.jpg';
import sky from '../hosted-media/board/sky.jpg';
import street from '../hosted-media/board/street.jpg';
import threshold from '../hosted-media/board/threshold.jpg';
import together from '../hosted-media/board/together.jpg';
import window from '../hosted-media/board/window.jpg';

/** The song changes every four bars: 10.435 seconds at 92 beats a minute. A panel is one of those. */
export const SECTION = 10.43537;

export const PARTS = ['piano', 'high piano', 'guitar', 'sampled guitar', 'percussion', 'bass', 'strings'] as const;

export type Panel = {
  /** Which parts play, in the order of PARTS. Measured from the stems. */
  plays: string;
  /** The words that belong here. Their placement is a reading of the music, since the song has no voice. */
  words: string[];
  /** One picture, or several when the film cuts on the bar. Empty when the footage is still to find. */
  frames: string[];
  /** How much of the screen the film fills, 0 to 1. */
  fills: number;
  sees: string;
  does?: string;
  /** What footage is still needed, if any. */
  needs?: string;
};

export type Act = { name: string; feel: string; from: number; panels: Panel[] };

export const ACTS: Act[] = [
  {
    name: 'Verse one',
    feel: 'Searching in the dark',
    from: 0,
    panels: [
      {
        plays: '1010000',
        words: ['Somewhere deep within the ocean of my memories'],
        frames: [],
        fills: 0.3,
        sees: 'Black. A sea at night, barely there. One small frame of film flickers on, far off.',
        does: 'You hold the only light. Move it and the dark gives up pieces of her.',
        needs: 'The sea at night, and something small washing in.',
      },
      {
        plays: '0010100',
        words: ['There’s a message in a bottle full of broken dreams'],
        frames: [street],
        fills: 0.36,
        sees: 'The drums come in. A street, a parked car. The frame is small and you have to look for it.',
      },
      {
        plays: '0010110',
        words: ['Waiting on the day when it will wash ashore for me', 'Bringing me some peace of mind'],
        frames: [laugh],
        fills: 0.44,
        sees: 'The bass arrives and so does she: laughing in the passenger seat. The frame grows a little.',
      },
    ],
  },
  {
    name: 'Before the chorus',
    feel: 'Everything stops but her',
    from: 3,
    panels: [
      {
        plays: '1000101',
        words: ['Since everything I’ve done', 'And everything I do', 'Seems to find a way', 'To bring me back to you'],
        frames: [close],
        fills: 0.56,
        sees: 'The bass and guitar drop out. One held look, slowed right down, coming into focus as the strings rise.',
        does: 'Nothing to do. The light stops following you and stays on her.',
      },
    ],
  },
  {
    name: 'Chorus',
    feel: 'It floods in',
    from: 4,
    panels: [
      {
        plays: '1010111',
        words: ['And it all comes back to you in the end', 'All my biggest hopes and dreams'],
        frames: [road, sky],
        fills: 1,
        sees: 'Everything plays at once and the film opens to fill the whole screen. Daylight. It cuts on every bar.',
        does: 'You stop searching. It comes to you. Touch it and it surges: brighter, closer.',
      },
      {
        plays: '1010111',
        words: ['The pain and all my insecurities', 'They all comes back to you, baby'],
        frames: [embrace, above],
        fills: 1,
        sees: 'Faster cuts, two pictures laid over each other. On the last bar it starts to pull away.',
      },
    ],
  },
  {
    name: 'Verse two',
    feel: 'Night, and the specifics',
    from: 6,
    panels: [
      {
        plays: '0001110',
        words: ['You could light me up and throw me down', 'Like I was just another cigarette', 'You smoked out in the alley on your break'],
        frames: [],
        fills: 0.4,
        sees: 'Back to the dark, smaller again. The sampled guitar. A match, smoke, a back door.',
        does: 'The light is yours again, and this time it is an ember: it glows when you move, and dims when you stop.',
        needs: 'A cigarette lit and dropped, an alley or a back door at night.',
      },
      {
        plays: '0001111',
        words: ['And I would come and pick you up', 'And take you out and we would spend the whole night', 'Dreaming about how we’d grow old in each others arms'],
        frames: [pickup, headlights, nightcar],
        fills: 0.5,
        sees: 'The car pulls up. Headlights on a dark road. Two faces lit by the dashboard, talking all night.',
      },
    ],
  },
  {
    name: 'Before the chorus',
    feel: 'The turn',
    from: 8,
    panels: [
      {
        plays: '1000101',
        words: ['But now we’re here', 'Where everything I do', 'Seems to find a way', 'To bring me back to you'],
        frames: [door, here],
        fills: 0.56,
        sees: 'The music drops out again. Two silhouettes at a door. Then one person alone, looking down.',
        does: 'Nothing. It holds.',
      },
    ],
  },
  {
    name: 'Chorus',
    feel: 'Fuller, and it hurts more',
    from: 9,
    panels: [
      {
        plays: '1010111',
        words: ['And it all comes back to you in the end', 'All my biggest hopes and dreams'],
        frames: [grass, together],
        fills: 1,
        sees: 'It floods in again, and now it is the closest pictures: the grass, her hands in his.',
        does: 'Touch to surge, as before.',
      },
      {
        plays: '1010111',
        words: ['The pain and all my insecurities', 'They all comes back to you, baby'],
        frames: [kiss, threshold, fire],
        fills: 1,
        sees: 'The life they dreamed of that night: carried over a threshold, a fire, a kiss. Imagined, so it flickers.',
      },
    ],
  },
  {
    name: 'Bridge',
    feel: 'Far away, and she is still there',
    from: 11,
    panels: [
      {
        plays: '0000011',
        words: ['And somehow no matter how far away I go'],
        frames: [window],
        fills: 1,
        sees: 'Only bass and strings. Empty country passing a train window. No one in it.',
        does: 'Drag to travel. You can go as far and as fast as you like.',
      },
      {
        plays: '1001111',
        words: ['I always feel like you’re still here'],
        frames: [far],
        fills: 1,
        sees: 'Her face comes up in the glass, over the fields. The further you drag, the clearer she gets.',
      },
      {
        plays: '1011111',
        words: ['And despite how hard I try to let it slide'],
        frames: [chicago, newyork],
        fills: 1,
        sees: 'The places Patrick has lived: Chicago, New York. She is laid over each of them.',
      },
      {
        plays: '1010111',
        words: ['I can’t help but feel you by my side'],
        frames: [losangeles],
        fills: 1,
        sees: 'Then Los Angeles. The song builds under it; the film runs faster through the gate.',
        needs: 'Los Angeles itself. This frame is a stand-in from a desert town.',
      },
    ],
  },
  {
    name: 'Last chorus',
    feel: 'Everything at once',
    from: 15,
    panels: [
      {
        plays: '1110111',
        words: ['And it all comes back to you in the end', 'All my biggest hopes and dreams'],
        frames: [all, road],
        fills: 1,
        sees: 'The high piano enters. Every picture so far, three and four deep, in the one frame. The first colour.',
        does: 'You cannot dim it now. Every touch adds another layer.',
      },
      {
        plays: '1110111',
        words: ['The pain and all my insecurities', 'They all comes back to you, baby'],
        frames: [close],
        fills: 1,
        sees: 'The layers fall away one by one until only the look from the first verse is left, filling the screen.',
      },
    ],
  },
  {
    name: 'After',
    feel: 'Peace of mind',
    from: 17,
    panels: [
      {
        plays: '1010000',
        words: [],
        frames: [above],
        fills: 0.36,
        sees: 'Piano and guitar alone, as it began. The two of them walk away down the road, small. The sea again. Something washes in.',
        does: 'The light is yours once more. Let it rest and the film runs out to white.',
        needs: 'The same sea as the opening, by day.',
      },
    ],
  },
];

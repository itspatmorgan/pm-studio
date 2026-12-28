// The first shot, and how the camera leaves it. It opens close and square on the painted sign, then pulls straight back
// and along to the blank house, which the whole sequence is there to introduce.

/** The middle of a sign's words in its photo, as shares of the street's height. */
export interface SignWords {
  x: number;
  y: number;
}

/**
 * A window wider than this needs the longer sign, or the street begins too late to put the first house in the middle. In
 * a narrower one the longer sign would lose the start of its name.
 */
export const isWideStreet = (width: number, height: number) => width / height >= 1.72;

/**
 * How far along the street to stand: always with the first house in the middle, as near as the street's beginning allows.
 * In whole pixels, and from the slots' own fractional widths, which is where the scroller comes to rest: `offsetLeft`
 * rounds them, and the street then moved by up to a pixel as the camera handed over to the scroller.
 */
export const openingScroll = (sign: HTMLElement, house: HTMLElement, width: number) => {
  const wide = (slot: HTMLElement) => Number.parseFloat(getComputedStyle(slot).width);
  return Math.round(Math.max(0, wide(sign) + wide(house) / 2 - width / 2));
};

/** How many houses after the first are in view where the opening ends: the first stands in the middle, and the narrowest
 * is 0.56 of the street's height wide. */
export const housesInShot = (width: number, height: number) => Math.max(1, Math.ceil((width / height / 2 - 0.29) / 0.56));

/**
 * The transform that puts the sign's words in the middle of the window. It moves the street's world: the street, `top`
 * down it and `height` tall, and on an upright window the sky over it and the road in front, `world` tall in all.
 */
export function closeOnSign(left: number, words: SignWords, width: number, height: number, top = 0, world = height): Shot {
  const x = left + words.x * height;
  const y = top + words.y * height;
  // Just close enough that the street's beginning stays out of the frame.
  const scale = Math.max(1.12, width / 2 / x);
  const shift = Math.min(0, Math.max(world - world * scale, world / 2 - y * scale));
  return { x: width / 2 - x * scale, y: shift, scale };
}

/** Where the camera is: the street's world moved by `x` and `y`, then scaled. */
export interface Shot {
  x: number;
  y: number;
  scale: number;
}

export const shotText = ({ x, y, scale }: Shot) => `translate(${x}px, ${y}px) scale(${scale})`;

/**
 * The camera leaves the sign in one move that never seems to start or stop. While the words are painted it already drifts
 * back, too slowly to notice, and the pull takes over at the drift's own speed. It comes to rest more slowly than it
 * gathered pace. How far along it is goes from 0, at the sign, to 1, where the street rests.
 */
const DRIFT = { speed: 0.02, gathers: 1.5 };
export interface Progress {
  at: number;
  /** Per second. */
  speed: number;
}

export function drift(seconds: number): Progress {
  const { speed, gathers } = DRIFT;
  return seconds < gathers
    ? { at: (speed * seconds ** 2) / (2 * gathers), speed: (speed * seconds) / gathers }
    : { at: speed * (seconds - gathers / 2), speed };
}

/** The way back to where the street rests, `t` of the way through its `seconds`, from wherever the drift had got to. */
export function pullBack(from: Progress, t: number, seconds: number) {
  const pull = t ** 3 * (20 + t * (-45 + t * (36 - 10 * t)));
  // The drift's own speed, let go of along the way.
  const carried = from.speed * seconds * t * (1 - t) ** 3 * (1 + 3 * t);
  return from.at + (1 - from.at) * pull + carried;
}

/** A size on its way to another. Each step changes it by the same share, as walking does; the same amount instead rushes. */
export const sizeAt = (from: number, to: number, at: number) => from * (to / from) ** at;

/** Where the camera is, `at` of the way from the sign to where the street rests, `along` it. */
export function shotAt(close: Shot, along: number, at: number): Shot {
  const scale = sizeAt(close.scale, 1, at);
  // The point that stays still while the picture shrinks is the same all the way, so the path is one straight move.
  const gone = close.scale === 1 ? at : (close.scale - scale) / (close.scale - 1);
  return { x: close.x + (-along - close.x) * gone, y: close.y * (1 - gone), scale };
}

/** Tells the opening how far past it the camera is, in street heights, which is how its near and far parts move apart. */
export function setPast(opening: HTMLElement, scroll: number, width: number, height: number) {
  const past = (scroll + width / 2 - opening.offsetLeft - opening.clientWidth / 2) / height;
  if (past < 2) opening.style.setProperty('--past', Math.max(-0.2, Math.min(1.2, past)).toFixed(4));
}

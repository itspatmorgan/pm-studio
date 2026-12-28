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
 * The camera's way back from the sign to where the street rests, `along` it. Each step shrinks the picture by the same
 * share, as walking backwards does; shrinking it by the same amount instead starts slowly and then rushes at the end.
 */
export function pullBack(close: Shot, along: number, steps = 90): Keyframe[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    // Starts and stops with no jolt: neither its speed nor its pace of change jumps.
    const at = t ** 3 * (t * (t * 6 - 15) + 10);
    const scale = close.scale ** (1 - at);
    // The point that stays still while the picture shrinks is the same all the way, so the path is one straight move.
    const gone = close.scale === 1 ? at : (close.scale - scale) / (close.scale - 1);
    return { transform: shotText({ x: close.x + (-along - close.x) * gone, y: close.y * (1 - gone), scale }) };
  });
}

/** Tells the opening how far past it the camera is, in street heights, which is how its near and far parts move apart. */
export function setPast(opening: HTMLElement, scroll: number, width: number, height: number) {
  const past = (scroll + width / 2 - opening.offsetLeft - opening.clientWidth / 2) / height;
  if (past < 2) opening.style.setProperty('--past', Math.max(-0.2, Math.min(1.2, past)).toFixed(4));
}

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
export const isWideStreet = (width: number, height: number) => width / height >= 1.85;

/** How far along the street to stand: always with the first house in the middle, as near as the street's beginning allows. */
export const openingScroll = (house: HTMLElement, width: number) =>
  Math.max(0, house.offsetLeft + house.clientWidth / 2 - width / 2);

/**
 * The transform that puts the sign's words in the middle of the window. It moves the street's world: the street, `top`
 * down it and `height` tall, and on an upright window the sky over it and the road in front, `world` tall in all.
 */
export function closeOnSign(left: number, words: SignWords, width: number, height: number, top = 0, world = height): string {
  const x = left + words.x * height;
  const y = top + words.y * height;
  // Just close enough that the street's beginning stays out of the frame.
  const scale = Math.max(1.12, width / 2 / x);
  const shift = Math.min(0, Math.max(world - world * scale, world / 2 - y * scale));
  return `translate(${width / 2 - x * scale}px, ${shift}px) scale(${scale})`;
}

/** Tells the opening how far past it the camera is, in street heights, which is how its near and far parts move apart. */
export function setPast(opening: HTMLElement, scroll: number, width: number, height: number) {
  const past = (scroll + width / 2 - opening.offsetLeft - opening.clientWidth / 2) / height;
  if (past < 2) opening.style.setProperty('--past', Math.max(-0.2, Math.min(1.2, past)).toFixed(4));
}

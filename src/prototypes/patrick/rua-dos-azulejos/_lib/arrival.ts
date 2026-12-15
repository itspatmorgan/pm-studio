// The first shot, and how the camera leaves it. It opens close and square on the painted sign, then pulls straight back
// and along to the street.

/** A sign's words in its photo, as shares of the street's height: their middle, and where they begin. */
export interface SignWords {
  x: number;
  y: number;
  left: number;
}

/**
 * From this shape of window the wide sign leaves the first house in the middle, with its words still showing. A
 * narrower window needs the narrower sign for that.
 */
export const isWideStreet = (width: number, height: number) => width / height >= 1.93;

/**
 * How far along the street to stand: with the first house in the middle, if the sign's words still fit beside it, and
 * otherwise with the words as near the middle as the street's beginning allows.
 */
export function openingScroll(sign: HTMLElement, house: HTMLElement, words: SignWords, width: number): number {
  const centered = house.offsetLeft + house.clientWidth / 2 - width / 2;
  if (centered > 0 && centered <= sign.offsetLeft + words.left * sign.clientHeight) return centered;
  return Math.max(0, sign.offsetLeft + words.x * sign.clientHeight - width / 2);
}

/** The transform, from the street's top left corner, that puts the sign's words in the middle of the window. */
export function closeOnSign(left: number, words: SignWords, width: number, height: number): string {
  const x = left + words.x * height;
  const y = words.y * height;
  // Just close enough that the street's beginning stays out of the frame.
  const scale = Math.max(1.12, width / 2 / x);
  const top = Math.min(0, Math.max(height - height * scale, height / 2 - y * scale));
  return `translate(${width / 2 - x * scale}px, ${top}px) scale(${scale})`;
}

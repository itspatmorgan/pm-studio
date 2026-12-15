// The first shot, and how the camera leaves it. It opens square on the painted sign, close enough that the sign fills
// the frame, then pulls straight back to the street.

/** The sign's words in its photo, as shares of the street's height: their middle and how far they reach. */
const WORDS = { x: 445 / 1280, y: 945 / 1280, left: 80 / 1280 };
/** The sign's tiles, side to side. */
const PANEL = 0.69;

/** How far along the street to stand: with the first house in the middle, if the sign's words still fit beside it. */
export function openingScroll(sign: HTMLElement, house: HTMLElement, width: number): number {
  const centered = house.offsetLeft + house.clientWidth / 2 - width / 2;
  return centered > 0 && centered <= sign.offsetLeft + WORDS.left * sign.clientHeight ? centered : 0;
}

/** The transform, from the stage's top left corner, that puts the sign's words in the middle of the window. */
export function closeOnSign(sign: HTMLElement, scrollLeft: number, width: number, height: number): string {
  const x = sign.offsetLeft - scrollLeft + WORDS.x * height;
  const y = WORDS.y * height;
  // Close enough that the frame never reaches past either side of the street.
  const scale = Math.max(1.12, (width * 0.94) / (PANEL * height), width / 2 / x, width / 2 / (width - x));
  const within = (wanted: number, size: number) => Math.min(0, Math.max(size - size * scale, wanted));
  return `translate(${within(width / 2 - x * scale, width)}px, ${within(height / 2 - y * scale, height)}px) scale(${scale})`;
}

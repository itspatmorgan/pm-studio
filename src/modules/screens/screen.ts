// The screen file format, shared by the build's check and the app. Plain functions, no imports, so Node loads them.
//
// { "studioId": "…", "address": "/visuals/brand", "width": 1440 }
//
// `address` is a page of this studio: a path from its root, with a query or hash if the page reads one. It never
// names another site. `width` is the screen width the page is laid out at, in CSS pixels.
export type Screen = { address: string; width: number };

export const MIN_WIDTH = 320;
export const MAX_WIDTH = 3840;

export function parseScreen(source: string): Screen | null {
  return problemsOf(source).length ? null : (JSON.parse(source) as Screen);
}

export function problemsOf(source: string): string[] {
  let data: unknown;
  try {
    data = JSON.parse(source);
  } catch {
    return ['A screen is JSON: { "address": "/a/page", "width": 1440 }. Fix the syntax.'];
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return ['A screen is a JSON object with address and width.'];
  const { address, width } = data as Record<string, unknown>;
  const problems: string[] = [];
  if (typeof address !== 'string' || !address.startsWith('/') || address.startsWith('//') || /[\s\\]/.test(address))
    problems.push('Set address to a page of this studio, starting with "/", such as "/visuals".');
  if (typeof width !== 'number' || !Number.isInteger(width) || width < MIN_WIDTH || width > MAX_WIDTH)
    problems.push(`Set width to the screen width in pixels, a whole number from ${MIN_WIDTH} to ${MAX_WIDTH}.`);
  return problems;
}

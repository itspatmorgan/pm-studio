// The screen file format, shared by the build's check and the app. Plain functions, no imports, so Node loads them.
//
// { "studioId": "…", "address": "/prototypes", "width": 1440, "scene": "new-prototype", "theme": "dark", "frame": "studio" }
//
// `address` is a page of this studio: a path from its root, with a query or hash if the page reads one. It never
// names another site. `width` is the screen width the page is laid out at, in CSS pixels. Optional: `scene` opens
// the page in a state its component declares with isScene (src/platform/app/shell/scenes.ts), `theme` shows it
// light or dark, and `frame` with the rail ("studio") or alone with the immersive bar ("immersive",
// src/platform/app/shell/frame.tsx). Without them, the page opens as it loads: in the viewer's own mode, and in the
// frame the studio declares where it runs. `local: true` marks a state that
// exists only in a local studio (the New prototype dialog, source editing, DialKit): a published studio shows a note
// in its place rather than a page that doesn't show the state.
export type Screen = {
  address: string;
  width: number;
  scene?: string;
  theme?: 'light' | 'dark';
  frame?: 'studio' | 'immersive';
  local?: boolean;
};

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
  const { address, width, scene, theme, frame, local } = data as Record<string, unknown>;
  const problems: string[] = [];
  if (typeof address !== 'string' || !address.startsWith('/') || address.startsWith('//') || /[\s\\]/.test(address))
    problems.push('Set address to a page of this studio, starting with "/", such as "/prototypes".');
  if (typeof width !== 'number' || !Number.isInteger(width) || width < MIN_WIDTH || width > MAX_WIDTH)
    problems.push(`Set width to the screen width in pixels, a whole number from ${MIN_WIDTH} to ${MAX_WIDTH}.`);
  if (scene !== undefined && (typeof scene !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(scene)))
    problems.push('Set scene to the id a page declares, in lowercase words with dashes, such as "new-prototype".');
  if (theme !== undefined && theme !== 'light' && theme !== 'dark') problems.push('Set theme to "light" or "dark".');
  if (frame !== undefined && frame !== 'studio' && frame !== 'immersive')
    problems.push('Set frame to "studio" (with the rail) or "immersive" (the page alone), or leave it out.');
  if (local !== undefined && typeof local !== 'boolean')
    problems.push('Set local to true for a state only a local studio has, or leave it out.');
  return problems;
}

// The address the frame opens: the page, with its scene, theme and frame as query parameters.
export function screenAddress({ address, scene, theme, frame }: Screen): string {
  const extra = [scene && `studio-scene=${scene}`, theme && `studio-theme=${theme}`, frame && `studio-frame=${frame}`]
    .filter(Boolean)
    .join('&');
  if (!extra) return address;
  const hash = address.indexOf('#');
  const [path, fragment] = hash < 0 ? [address, ''] : [address.slice(0, hash), address.slice(hash)];
  return `${path}${path.includes('?') ? '&' : '?'}${extra}${fragment}`;
}

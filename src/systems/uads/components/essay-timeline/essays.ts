// What an essay is to UADS: when, its address, its title, the art the Pattern Engine draws for it, its theme, and whether he features it.
// The essays themselves are content, not the design system's: a page hands them to its parts with `EssaysProvider`.

/** The themes he files them under, in the order they're offered. */
export const themes = ['Design', 'Creative practice', 'AI', 'Systems thinking', 'Career'] as const;
export type Theme = (typeof themes)[number];
export type Essay = { date: string; slug: string; title: string; about: string; pattern: string; seed: number; theme: Theme; featured: boolean };

/** A theme as the essays' sources write it ("Systems Thinking"), as the site names it. */
export const themeOf = (name?: string): Theme => themes.find(t => t.toLowerCase() === name?.trim().toLowerCase()) ?? 'Creative practice';

/** The years they span, newest first. */
export const yearsOf = (essays: Essay[]) => {
  const all = essays.map(e => Number(e.date.slice(0, 4)));
  if (!all.length) return [];
  const [last, first] = [Math.max(...all), Math.min(...all)];
  return Array.from({ length: last - first + 1 }, (_, i) => last - i);
};
export const through = (date: string) => {
  const d = new Date(`${date}T12:00:00Z`);
  return (d.getTime() - Date.UTC(d.getUTCFullYear(), 0, 1)) / 31557600000;
};
export const monthOf = (date: string) => new Date(`${date}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });


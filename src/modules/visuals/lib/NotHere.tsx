import type { ReactNode } from 'react';
import type { FormatId } from './formats';
import type { VisualMeta } from './visual';

/** Where a format's film is, under the studio's own base path. */
export const filmAt = (film: VisualMeta['film'], format: FormatId) => `${import.meta.env.BASE_URL}${(film?.[format] ?? '').replace(/^\//, '')}`;

/** In place of a film or storyboard that only the computer it was made on has. */
export const NotHere = ({ children }: { children: ReactNode }) => (
  <p style={{ height: '100%', margin: 0, padding: 80, display: 'grid', placeItems: 'center', textAlign: 'center', textWrap: 'balance', fontSize: 34, lineHeight: 1.35, opacity: 0.7 }}>{children}</p>
);

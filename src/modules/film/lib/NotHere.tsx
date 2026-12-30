import type { ReactNode } from 'react';

/** In place of a video or storyboard that only the computer it was made on has. */
export const NotHere = ({ children }: { children: ReactNode }) => (
  <p style={{ height: '100%', margin: 0, padding: 80, display: 'grid', placeItems: 'center', textAlign: 'center', textWrap: 'balance', fontSize: 34, lineHeight: 1.35, opacity: 0.7 }}>{children}</p>
);

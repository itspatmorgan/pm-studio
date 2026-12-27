import type { ReactNode } from 'react';

interface SchemeProps {
  /** Which of the system's two color schemes everything inside takes. */
  mode: 'light' | 'dark';
  children: ReactNode;
}

/** Puts part of a page in light or dark, whatever the page around it is in. It draws nothing itself and takes no space. */
export function Scheme({ mode, children }: SchemeProps) {
  return (
    <div className="material-theme contents" data-color-mode={mode} style={{ colorScheme: mode }}>
      {children}
    </div>
  );
}

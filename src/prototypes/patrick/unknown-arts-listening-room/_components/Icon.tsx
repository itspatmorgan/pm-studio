/** The signs everyone already knows from every other player. */
const SIGNS = {
  // Filled, these look heavier than the ones drawn in line, so they stand a little shorter, and all the same height.
  play: <path d="M7 5.9v12.2c0 .8.9 1.3 1.5.8l9.6-6.1a1 1 0 0 0 0-1.6L8.5 5.1C7.9 4.6 7 5.1 7 5.9Z" fill="currentColor" stroke="none" />,
  pause: <path d="M6 5h4.2v14H6zM13.8 5H18v14h-4.2z" fill="currentColor" stroke="none" />,
  stop: <rect x="5" y="5" width="14" height="14" rx="1" fill="currentColor" stroke="none" />,
  records: <path d="M4 4v16M8 4v16M12 4v16M15.2 4.6 20 19.6" />,
  faders: <path d="M6 4v16M12 4v16M18 4v16M3.8 15h4.4M9.8 8h4.4M15.8 13h4.4" />,
  volume: <path d="M3.5 9.2v5.6h3.4l5.1 4.4V4.8L6.9 9.2H3.5ZM15.3 8.8a4.6 4.6 0 0 1 0 6.4M18 6a8.5 8.5 0 0 1 0 12" />,
  back: <path d="M19 12H5M11 6l-6 6 6 6" />,
  on: <path d="M5 12h14M13 6l6 6-6 6" />,
  over: <path d="M12.5 4.5H4v15h8.5M12.5 2.5v19M16 6.2c2.9.9 4.5 3 4.5 5.8s-1.6 4.9-4.5 5.8M18.6 19.3 16 17.8l1.5-2.6" />,
  about: <path d="M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17ZM12 11.2v5M12 7.9v.01" />,
  reset: <path d="M4.5 4.5V10H10M4.9 10a7.8 7.8 0 1 1-.6 4.6" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
};
export function Icon({ of }: { of: keyof typeof SIGNS }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {SIGNS[of]}
    </svg>
  );
}

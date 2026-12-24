/** The signs everyone already knows from every other player. */
const SIGNS = {
  play: <path d="M7 4.6v14.8c0 .8.9 1.3 1.6.8l11-7.4a1 1 0 0 0 0-1.6l-11-7.4c-.7-.5-1.6 0-1.6.8Z" fill="currentColor" stroke="none" />,
  pause: <path d="M7 4h3.4v16H7zM13.6 4H17v16h-3.4z" fill="currentColor" stroke="none" />,
  stop: <rect x="5.5" y="5.5" width="13" height="13" rx="1" fill="currentColor" stroke="none" />,
  records: <path d="M4 4v16M8 4v16M12 4v16M15.2 4.6 20 19.6" />,
  faders: <path d="M6 4v16M12 4v16M18 4v16M3.8 15h4.4M9.8 8h4.4M15.8 13h4.4" />,
  volume: <path d="M4 9.5v5h3.2L12 18.6V5.4L7.2 9.5H4ZM15.4 9a4.2 4.2 0 0 1 0 6M18 6.4a8 8 0 0 1 0 11.2" />,
  flip: <path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.6M20 4v4.6h-4.6M20 12a8 8 0 0 1-13.7 5.6L4 15.4M4 20v-4.6h4.6" />,
  back: <path d="M19 12H5M11 6l-6 6 6 6" />,
  on: <path d="M5 12h14M13 6l6 6-6 6" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
};
export function Icon({ of }: { of: keyof typeof SIGNS }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {SIGNS[of]}
    </svg>
  );
}

import type { Story } from './story';

/** A story's words in order: how a storyboard looks small, or away from its page, such as on a canvas. */
export function StoryOutline({ story }: { story: Story }) {
  return (
    <div style={{ width: '100%', height: '100%', overflow: 'hidden', padding: '64px 72px' }}>
      <p style={{ margin: 0, fontSize: 44, lineHeight: 1.15, fontWeight: 600, letterSpacing: '-0.015em' }}>{story.title}</p>
      <ol style={{ margin: '40px 0 0', padding: 0, listStyle: 'none' }}>
        {story.moments.map((moment, n) => (
          <li key={n} style={{ display: 'flex', gap: 28, padding: '15px 0', fontSize: 30, lineHeight: 1.3, borderTop: '1px solid color-mix(in srgb, currentColor 15%, transparent)' }}>
            <span style={{ width: 36, flexShrink: 0, opacity: 0.55, fontVariantNumeric: 'tabular-nums' }}>{n + 1}</span>
            {moment.title}
          </li>
        ))}
      </ol>
    </div>
  );
}

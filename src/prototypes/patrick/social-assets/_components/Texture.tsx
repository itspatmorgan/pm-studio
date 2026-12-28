import type { CSSProperties } from 'react';
import { Field, type Hatch } from '@/systems/uads/components/hatch';
import type { Sheet } from '@/systems/uads/components/ink';
import { paper } from './Banner';

// One of the site's hatches as a quiet ground, in the ink of the paper it's on. It's drawn twice its size on the site, since a site
// shows these pictures at a half to a third of theirs. Each hatch keeps its meaning there: a grid for his own projects, dots for tools, rules for writing.
export function Texture({ hatch, on, className = '' }: { hatch: Hatch; on: Sheet['id']; className?: string }) {
  return (
    <div className={className} style={{ '--foreground': paper(on).line } as CSSProperties}>
      <Field quiet hatch={hatch} className="size-full [mask-size:24px_24px]!" />
    </div>
  );
}

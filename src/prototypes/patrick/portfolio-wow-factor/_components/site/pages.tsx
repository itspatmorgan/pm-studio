import { GuidePage } from '../stage/guide';
import { WritingPage } from '../stage/scenes';
import { drawing } from '../stage/films';
import { useCtl } from './shell';

// The site's writing and principles. Each is a page that worked on the staged table, set on the site instead.

export function Writing() {
  const c = useCtl();
  return <WritingPage c={c} art={() => c.visit('patterns', 3, drawing(c.now.essay))} />;
}

export function Principles() {
  const c = useCtl();
  return <GuidePage still={c.still} phone={c.phone} />;
}

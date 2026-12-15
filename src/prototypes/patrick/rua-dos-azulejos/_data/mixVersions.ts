import type { Mix } from '../_lib/soundMix';

/** A mix worth keeping, in _sound/versions/<id>.json. `about` says what was done to each scene, and why. */
export type MixVersion = { id: string; name: string; about: Partial<Record<keyof Mix, string>>; mix: Mix };

const files = import.meta.glob<MixVersion>('../_sound/versions/*.json', { eager: true, import: 'default' });
/** Newest first. */
export const MIX_VERSIONS = Object.values(files).sort((a, b) => b.id.localeCompare(a.id));

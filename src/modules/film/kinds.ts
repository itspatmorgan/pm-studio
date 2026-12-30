// What a video's page calls each kind of thing in it, and its icon, the same on the timeline and in the panel of dials.
import { EaseInOutIcon, Film01Icon, Note01Icon, VolumeHighIcon } from '@hugeicons/core-free-icons';
import type { IconSvgElement } from '@hugeicons/react';
import type { Kind } from './dials.ts';

export const KIND: Record<Kind | 'Notes', { icon: IconSvgElement; about: string }> = {
  Notes: { icon: Note01Icon, about: 'What’s been said, at the moment it’s about' },
  Shots: { icon: Film01Icon, about: 'What you see' },
  Moves: { icon: EaseInOutIcon, about: 'The camera moves and fades you can retime' },
  Sounds: { icon: VolumeHighIcon, about: 'What you hear' },
};

// What a video's page calls each kind of thing in it, and its icon, the same on the timeline and among its adjustments.
import { EaseInOutIcon, Film01Icon, VolumeHighIcon } from '@hugeicons/core-free-icons';
import type { IconSvgElement } from '@hugeicons/react';
import type { Kind } from './dials.ts';

export const KIND: Record<Kind, { icon: IconSvgElement; about: string }> = {
  Shots: { icon: Film01Icon, about: 'What you see' },
  Moves: { icon: EaseInOutIcon, about: 'The camera moves and fades you can retime' },
  Sounds: { icon: VolumeHighIcon, about: 'What you hear' },
};

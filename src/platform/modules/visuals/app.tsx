// Visuals in the app: an artifact type of prototypes. A visual has its page, its card on a prototype's Overview, and New
// visual (artifact.tsx). Everything around them is the platform's.
import { Image02Icon } from '@hugeicons/core-free-icons';
import type { ModuleApp } from '#studio/ui';
import { visualArtifact } from './artifact.tsx';

export default {
  icon: Image02Icon,
  rail: 'none',
  order: 5,
  folderArtifact: visualArtifact,
} satisfies ModuleApp;

// What each kind of "New" in the system content is called, and how it looks in a menu. What can be made
// where is src/platform/modules/systems/content/rules.ts.
import { File01Icon, FolderAddIcon, MagicWand01Icon } from '@hugeicons/core-free-icons';
import type { NewKind } from '@/platform/modules/systems/content/rules';

export const NEW_KINDS: Record<NewKind, { label: string; icon: typeof File01Icon }> = {
  document: { label: 'Document', icon: File01Icon },
  folder: { label: 'Folder', icon: FolderAddIcon },
  skill: { label: 'Skill', icon: MagicWand01Icon },
  file: { label: 'File', icon: File01Icon },
};

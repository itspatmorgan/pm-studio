// Media in the app: a page on each prototype for the files it keeps (MediaPage.tsx), and how a hosted file stands, which
// other pages show beside it (ModuleApp.useFileStatus). Local only: the published site has nothing to manage or compare.
import { CloudIcon } from '@hugeicons/core-free-icons';
import type { ModuleApp } from '#studio/ui';
import { MediaPage } from './MediaPage.tsx';
import { useFileStatus } from './status.ts';

export default {
  localOnly: true,
  icon: CloudIcon,
  rail: 'none',
  order: 90,
  useFileStatus,
  prototypePages: [{ id: 'media', label: 'Media', icon: CloudIcon, shown: () => import.meta.env.DEV, Page: MediaPage }],
} satisfies ModuleApp;

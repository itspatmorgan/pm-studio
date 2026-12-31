// Writing is local, so a published studio never loads the editor.
import { preloadIdentity } from '../data/files';
import { lazyRouteComponent } from '@tanstack/react-router';

export const DocumentEditor = import.meta.env.DEV ? lazyRouteComponent(() => import('./editor/DocumentEditor')) : null;
export const preloadEditor = async () => {
  // Who's here decides whether it's shown, so the page opens as what it will be.
  if (DocumentEditor) await Promise.all([DocumentEditor.preload?.(), preloadIdentity()]);
};

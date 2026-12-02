// Visuals in the app: the /visuals index of projects (built like the Prototypes gallery), and Featured, the board of the
// visuals the studio leads with, across the front page below the search. A project opens like a prototype at
// /visuals/<project>, through the platform's section routes: on its page (VisualPage.tsx), with Visuals' file tree
// policy (nav.tsx).
import { createRoute } from '@tanstack/react-router';
import { Image02Icon } from '@hugeicons/core-free-icons';
import type { ModuleApp } from '#studio/ui';
import { APP_NAME } from '#studio/data';
import { Board } from './Board.tsx';
import { VisualsIndex, validateIndexSearch } from './VisualsIndex.tsx';
import { VisualPage } from './VisualPage.tsx';
import { KindsPage } from './KindsPage.tsx';
import { visualPolicy } from './nav.tsx';

export default {
  icon: Image02Icon,
  rail: 'top',
  order: 5,
  routes: root => [
    createRoute({
      getParentRoute: () => root,
      path: 'visuals',
      validateSearch: validateIndexSearch,
      head: () => ({ meta: [{ title: `Visuals — ${APP_NAME}` }] }),
      component: VisualsIndex,
    }),
    // Kinds of visual: each kind, its formats, and the instructions in use (KindsPage.tsx).
    createRoute({
      getParentRoute: () => root,
      path: 'visuals/kinds',
      head: () => ({ meta: [{ title: `Kinds of visual — ${APP_NAME}` }] }),
      component: KindsPage,
    }),
  ],
  homeBoard: Board,
  // A project opens on Overview, a contact sheet of its visuals at their picks, above its navigation's list; the visuals
  // follow, one row each. A version opens on the same page, on its visual's stage.
  itemType: {
    tree: visualPolicy,
    landing: VisualPage,
    shows: item => /\/v\d{2,}\.tsx$/.test(item.path),
  },
} satisfies ModuleApp;

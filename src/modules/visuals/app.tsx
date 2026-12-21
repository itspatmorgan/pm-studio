// Visuals in the app: the /visuals index of projects (built like the Prototypes gallery), and Featured, the board of the
// visuals the studio leads with, across the front page below the search. A project opens like a prototype at
// /visuals/<project>, through the platform's section routes: on its page (VisualPage.tsx), with Visuals' file tree
// policy (nav.tsx).
import { createRoute } from '@tanstack/react-router';
import { Image02Icon } from '@hugeicons/core-free-icons';
import { CommandItem } from '#studio/components';
import type { ModuleApp, PaletteContext } from '#studio/ui';
import { APP_NAME } from '#studio/data';
import { Board } from './Board.tsx';
import { VisualsIndex, validateIndexSearch } from './VisualsIndex.tsx';
import { VisualPage } from './VisualPage.tsx';
import { VisualTypesPage } from './VisualTypesPage.tsx';
import { visualPolicy } from './nav.tsx';

// Visuals among the palette's places, beside Prototypes.
function VisualsPlaces({ go }: PaletteContext) {
  return (
    <CommandItem value='visuals projects' onSelect={() => go({ to: '/visuals' } as never)}>
      Visuals
    </CommandItem>
  );
}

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
    // Visual types: each visual type, its formats, and the instructions in use (VisualTypesPage.tsx).
    createRoute({
      getParentRoute: () => root,
      path: 'visuals/types',
      head: () => ({ meta: [{ title: `Visual types — ${APP_NAME}` }] }),
      component: VisualTypesPage,
    }),
  ],
  homeBoard: Board,
  places: VisualsPlaces,
  // A project opens on Overview, a contact sheet of its visuals at their picks, above its navigation's list; the visuals
  // follow, one row each. A version opens on the same page, on its visual's stage.
  itemType: {
    tree: visualPolicy,
    landing: VisualPage,
    shows: item => /\/v\d{2,}\.tsx$/.test(item.path),
  },
} satisfies ModuleApp;

// Visuals in the app: the /visuals index of projects (built like the Prototypes gallery), and Featured, the board of the
// visuals the studio leads with, across the front page below the search. A project opens like a prototype at
// /visuals/<project>, through the platform's section routes: on its page (VisualPage.tsx), with Visuals' file tree
// policy (nav.tsx).
import { createRoute } from '@tanstack/react-router';
import { Image02Icon } from '@hugeicons/core-free-icons';
import { data } from './shared.tsx';
import type { ModuleApp } from '#studio/ui';
import { APP_NAME } from '#studio/data';
import { Board } from './Board.tsx';
import { VisualsIndex, validateIndexSearch } from './VisualsIndex.tsx';
import { VisualPage } from './VisualPage.tsx';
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
  ],
  homeBoard: Board,
  // A project opens on All visuals, a contact sheet of its visuals at their picks, the first row of its navigation; the
  // visuals follow, one row each. A version opens on the same page, on its visual's stage.
  sectionItem: {
    policy: visualPolicy,
    landing: VisualPage,
    shows: item => /^[a-z0-9-]+\/v\d{2,}\.tsx$/.test(item.path),
    // A visual's own address (/visuals/<project>/artifacts/<visual>) opens its current pick, or its newest version
    // before one is picked, so a link to a visual follows it as it improves.
    resolve: (proto, id, manifest) => {
      const visual = data(manifest)?.visuals.find(v => v.studioId === id && v.project === proto.id);
      const lead = visual && (visual.selected ?? visual.versions.at(-1));
      return lead && proto.artifacts.find(a => a.studioId === lead.studioId);
    },
  },
} satisfies ModuleApp;

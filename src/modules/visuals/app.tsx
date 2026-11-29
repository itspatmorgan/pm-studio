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
import { visualPolicy } from './nav.tsx';
import { FORMATS } from './lib/formats.ts';
import { data, versionName, visualName } from './shared.tsx';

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
  // A project opens on Overview, a contact sheet of its visuals at their picks, above its navigation's list; the visuals
  // follow, one row each. A version opens on the same page, on its visual's stage.
  sectionItem: {
    policy: visualPolicy,
    landing: VisualPage,
    shows: item => /\/v\d{2,}\.tsx$/.test(item.path),
    // A project's files are reached in Finder, which its menu keeps; Show all files, Open in editor and Copy path are for
    // working on code, which a visual project isn't.
    omitActions: ['showAllFiles', 'openInEditor', 'copyPath'],
    // A version shown elsewhere (on a canvas, in a document) is named by its visual and drawn whole at its format, as on
    // the visual's own page.
    describe: (proto, item, manifest) => {
      const visual = data(manifest)?.visuals.find(v => v.project === proto.id && v.versions.some(x => x.studioId === item.studioId));
      const version = visual?.versions.find(x => x.studioId === item.studioId);
      if (!visual || !version) return undefined;
      const format = FORMATS[version.format];
      return {
        label: `${visualName(visual)} · ${versionName(version)}`,
        size: { name: format.label, width: format.width, height: format.height },
      };
    },
  },
} satisfies ModuleApp;

// Film in the app: a prototype with films has a Films page, with the films being worked on and the thread a set is for.
// Only in a running studio, since the films are in the cutting room and a post isn't out until it's posted.
import { Film01Icon } from '@hugeicons/core-free-icons';
import { contribution } from '#studio/data';
import type { ModuleApp } from '#studio/ui';
import { FilmsPage } from './FilmsPage.tsx';
import { FILMS_PAGE, type FilmsContribution } from './films.ts';

export default {
  localOnly: true,
  icon: Film01Icon,
  rail: 'none',
  order: 60,
  prototypePages: [
    {
      id: FILMS_PAGE,
      label: 'Films',
      icon: Film01Icon,
      shown: ({ proto, manifest }) => !!proto.studioId && !!contribution<FilmsContribution>(manifest, 'film')?.prototypes.includes(proto.studioId),
      Page: FilmsPage,
    },
  ],
} satisfies ModuleApp;

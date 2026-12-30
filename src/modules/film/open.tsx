import { Film01Icon } from '@hugeicons/core-free-icons';
import type { FileTypeModule } from '#studio/data';
import FilmPage from './FilmPage';
import { loadFilm, type LoadedFilm } from './load';

export default { icon: Film01Icon, load: loadFilm, Page: FilmPage } satisfies FileTypeModule<LoadedFilm>;

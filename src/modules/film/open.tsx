import { PlayCircleIcon } from '@hugeicons/core-free-icons';
import type { FileTypeModule } from '#studio/data';
import FilmEmbed from './FilmEmbed';
import FilmPage from './FilmPage';
import { loadFilm, type LoadedFilm } from './load';

export default { icon: PlayCircleIcon, load: loadFilm, Page: FilmPage, Embed: FilmEmbed } satisfies FileTypeModule<LoadedFilm>;

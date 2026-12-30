import { PlayCircleIcon } from '@hugeicons/core-free-icons';
import type { FileTypeModule } from '#studio/data';
import VideoEmbed from './VideoEmbed';
import VideoPage from './VideoPage';
import { loadVideo, type LoadedVideo } from './load';

export default { icon: PlayCircleIcon, load: loadVideo, Page: VideoPage, Embed: VideoEmbed } satisfies FileTypeModule<LoadedVideo>;

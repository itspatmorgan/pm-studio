import { ComputerIcon } from '@hugeicons/core-free-icons';
import type { FileTypeModule } from '#studio/data';
import ScreenEmbed from './ScreenEmbed';
import ScreenPage from './ScreenPage';
import { loadScreen, type LoadedScreen } from './load';

export default {
  icon: ComputerIcon,
  load: loadScreen,
  Page: ScreenPage,
  Embed: ScreenEmbed,
} satisfies FileTypeModule<LoadedScreen>;

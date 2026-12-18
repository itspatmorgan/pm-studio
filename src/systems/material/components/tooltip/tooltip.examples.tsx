import { IconButton } from '../icon-button';
import { Tooltip, TooltipGroup } from './tooltip';

export const IconButtons = () => (
  <TooltipGroup>
    <div className="flex gap-3">
      <Tooltip label="Search">
        <IconButton icon="search" label="Search" />
      </Tooltip>
      <Tooltip label="Share">
        <IconButton icon="ios_share" label="Share" />
      </Tooltip>
      <Tooltip label="About">
        <IconButton icon="info" label="About" />
      </Tooltip>
    </div>
  </TooltipGroup>
);

export const Below = () => (
  <Tooltip label="Settings" side="bottom">
    <IconButton icon="settings" label="Settings" />
  </Tooltip>
);

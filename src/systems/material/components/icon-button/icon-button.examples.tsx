import { useState } from 'react';
import { IconButton } from './icon-button';

export const Variants = () => (
  <div className="flex gap-3">
    <IconButton icon="close" label="Close" />
    <IconButton variant="filled" icon="edit" label="Edit" />
    <IconButton variant="tonal" icon="palette" label="Change colors" />
    <IconButton variant="outlined" icon="download" label="Download" />
  </div>
);

export const Toggle = () => {
  const [muted, setMuted] = useState(false);
  return (
    <IconButton
      icon={muted ? 'volume_off' : 'volume_up'}
      label="Mute"
      aria-pressed={muted}
      onClick={() => setMuted(!muted)}
    />
  );
};

export const Disabled = () => (
  <div className="flex gap-3">
    <IconButton icon="undo" label="Undo" disabled />
    <IconButton variant="filled" icon="edit" label="Edit" disabled />
  </div>
);

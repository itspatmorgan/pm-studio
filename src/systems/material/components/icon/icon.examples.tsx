import { Icon } from './icon';

export const Symbols = () => (
  <div className="flex flex-wrap gap-6">
    {['home', 'search', 'favorite', 'photo_camera', 'palette', 'volume_up', 'light_mode', 'download'].map(name => (
      <Icon key={name} name={name} />
    ))}
  </div>
);

export const Color = () => (
  <div className="flex gap-6">
    <Icon name="check_circle" className="text-primary" />
    <Icon name="info" className="text-on-surface-variant" />
    <Icon name="error" className="text-error" />
  </div>
);

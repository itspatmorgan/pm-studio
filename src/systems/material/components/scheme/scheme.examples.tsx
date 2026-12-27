import { Button } from '../button';
import { Icon } from '../icon';
import { Switch } from '../switch';
import { Scheme } from './scheme';

const Card = ({ icon, name }: { icon: string; name: string }) => (
  <div className="flex w-64 flex-col gap-4 rounded-lg bg-surface-container p-5 text-on-surface">
    <div className="flex items-center gap-3 text-title-medium">
      <Icon name={icon} className="text-primary" />
      <span className="flex-1">{name}</span>
      <Switch aria-label={name} defaultChecked />
    </div>
    <div className="flex gap-2">
      <Button>Filled</Button>
      <Button variant="tonal">Tonal</Button>
    </div>
  </div>
);

export const SideBySide = () => (
  <div className="flex flex-wrap gap-4">
    <Scheme mode="light">
      <Card icon="light_mode" name="Light" />
    </Scheme>
    <Scheme mode="dark">
      <Card icon="dark_mode" name="Dark" />
    </Scheme>
  </div>
);

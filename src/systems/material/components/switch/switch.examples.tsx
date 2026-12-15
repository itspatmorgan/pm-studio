import { Switch } from './switch';

export const WithLabel = () => (
  <label className="inline-flex cursor-pointer items-center gap-3 text-body-medium">
    Blend two
    <Switch defaultChecked />
  </label>
);

export const States = () => (
  <div className="flex items-center gap-4">
    <Switch aria-label="Off" />
    <Switch aria-label="On" defaultChecked />
    <Switch aria-label="Off, unavailable" disabled />
    <Switch aria-label="On, unavailable" defaultChecked disabled />
  </div>
);

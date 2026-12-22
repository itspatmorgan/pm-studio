import { Checkbox } from './checkbox';

export const WithLabel = () => (
  <label className="inline-flex cursor-pointer items-center gap-1 text-body-large">
    <Checkbox defaultChecked />
    Cobalt
  </label>
);

export const States = () => (
  <div className="flex items-center gap-2">
    <Checkbox aria-label="Not picked" />
    <Checkbox aria-label="Picked" defaultChecked />
    <Checkbox aria-label="Not picked, unavailable" disabled />
    <Checkbox aria-label="Picked, unavailable" defaultChecked disabled />
  </div>
);

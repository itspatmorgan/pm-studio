import { Mark, StudioMark } from './mark';

export const Sizes = () => (
  <div className="flex items-end gap-8">
    <Mark className="size-9" />
    <Mark className="size-20" />
    <Mark className="size-40" />
  </div>
);

export const Studio = () => (
  <div className="flex items-end gap-8">
    <StudioMark className="size-9" />
    <StudioMark className="size-20" />
    <StudioMark className="size-40" />
  </div>
);

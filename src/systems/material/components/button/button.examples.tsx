import { Button } from './button';

export const Variants = () => (
  <div className="flex flex-wrap items-center gap-3">
    <Button>Filled</Button>
    <Button variant="tonal">Tonal</Button>
    <Button variant="elevated">Elevated</Button>
    <Button variant="outlined">Outlined</Button>
    <Button variant="text">Text</Button>
  </div>
);

export const Sizes = () => (
  <div className="flex flex-wrap items-center gap-3">
    <Button>Small</Button>
    <Button size="medium">Medium</Button>
  </div>
);

export const WithIcon = () => (
  <div className="flex flex-wrap items-center gap-3">
    <Button icon="add">Add a house</Button>
    <Button variant="tonal" icon="download">
      Download
    </Button>
  </div>
);

export const Disabled = () => (
  <div className="flex flex-wrap items-center gap-3">
    <Button disabled>Filled</Button>
    <Button variant="outlined" disabled>
      Outlined
    </Button>
    <Button variant="text" disabled>
      Text
    </Button>
  </div>
);

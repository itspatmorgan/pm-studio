import { Button } from '../button';
import { TextField } from './text-field';

export const Empty = () => <TextField label="Describe your own" className="max-w-sm" />;

export const Filled = () => (
  <TextField label="Sign your house" defaultValue="Casa da Esquina" supportingText="Shown on its plaque" className="max-w-sm" />
);

export const WithAction = () => (
  <TextField
    label="Describe it"
    trailing={
      <Button variant="text" icon="draw">
        Draw it
      </Button>
    }
    className="max-w-sm"
  />
);

export const LongerAnswer = () => (
  <TextField label="Note" rows={3} supportingText="What you hear, or what you’d like instead" className="max-w-sm" />
);

export const WithError = () => (
  <TextField label="Year" defaultValue="Tomorrow" error="Use a year, such as 1755" className="max-w-sm" />
);

export const Disabled = () => <TextField label="Street" defaultValue="Rua dos Azulejos" disabled className="max-w-sm" />;

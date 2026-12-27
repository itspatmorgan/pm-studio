import { Snackbar } from './snackbar';

export const WithAction = () => (
  <Snackbar action={{ label: 'Undo', onClick: () => {} }} className="w-80">
    House cleared
  </Snackbar>
);

export const MessageOnly = () => <Snackbar className="w-80">Link copied</Snackbar>;

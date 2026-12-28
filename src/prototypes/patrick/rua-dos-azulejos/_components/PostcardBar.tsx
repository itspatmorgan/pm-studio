// Under an open postcard: close it, or save it. When its house couldn't be sent, it says so and sends it again
// instead: the card can be saved from the house later.
import { Button } from '@/systems/material/components/button';
import styles from './StreetApp.module.css';

interface PostcardBarProps {
  name: string;
  /** The picture's address, once it's drawn. */
  url: string | null;
  /** Its house couldn't be sent: why, and sending it again. */
  unsent: { error: string | null; isSending: boolean; onSend: () => void } | null;
  onClose: () => void;
}

export function PostcardBar({ name, url, unsent, onClose }: PostcardBarProps) {
  const save = () => {
    const link = document.createElement('a');
    link.download = `${name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-')}-postcard.jpg`;
    link.href = url!;
    link.click();
  };

  return (
    <div className={styles.postcardBar}>
      {unsent && (
        <p role="alert" className={`${styles.postcardUnsent} text-body-medium`}>
          {unsent.isSending ? 'Sending your house…' : unsent.error}
        </p>
      )}
      <div className={styles.postcardButtons}>
        <Button variant="text" onClick={onClose}>
          Close
        </Button>
        {unsent ? (
          <Button icon="send" disabled={unsent.isSending} onClick={unsent.onSend}>
            {unsent.isSending ? 'Sending…' : 'Send again'}
          </Button>
        ) : (
          <Button icon="download" disabled={!url} onClick={save}>
            Save postcard
          </Button>
        )}
      </div>
    </div>
  );
}

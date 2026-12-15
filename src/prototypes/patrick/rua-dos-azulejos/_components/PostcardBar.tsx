// Under an open postcard: close it, or save it.
import { Button } from '@/systems/material/components/button';
import styles from './StreetApp.module.css';

interface PostcardBarProps {
  name: string;
  /** The picture's address, once it's drawn. */
  url: string | null;
  onClose: () => void;
}

export function PostcardBar({ name, url, onClose }: PostcardBarProps) {
  const save = () => {
    const link = document.createElement('a');
    link.download = `${name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-')}-postcard.jpg`;
    link.href = url!;
    link.click();
  };

  return (
    <div className={styles.postcardBar}>
      <Button variant="text" onClick={onClose}>
        Close
      </Button>
      <Button icon="download" disabled={!url} onClick={save}>
        Save postcard
      </Button>
    </div>
  );
}

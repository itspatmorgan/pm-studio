// Under an open postcard: save it, or for the street's own, send its link.
import { Button } from '@/systems/material/components/button';
import { useCopyLink } from '../_lib/useCopyLink';
import styles from './StreetApp.module.css';

interface PostcardBarProps {
  name: string;
  /** The picture's address, once it's drawn. */
  url: string | null;
  /** The street's address, on its own postcard. */
  link: string | null;
  onClose: () => void;
}

export function PostcardBar({ name, url, link, onClose }: PostcardBarProps) {
  const { copied, copy } = useCopyLink(link ?? '');
  const save = () => {
    const download = document.createElement('a');
    download.download = `${name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-')}-postcard.jpg`;
    download.href = url!;
    download.click();
  };

  return (
    <div className={styles.postcardBar}>
      {copied === 'failed' && (
        <p role="alert" className={styles.wallLink}>
          The link couldn’t be copied. Here it is: <a href={link!}>{link}</a>
        </p>
      )}
      <Button variant="text" onClick={onClose}>
        Close
      </Button>
      <Button variant={link ? 'outlined' : 'filled'} icon="download" disabled={!url} onClick={save}>
        {link ? 'Save' : 'Save postcard'}
      </Button>
      {link && (
        <Button icon={copied === 'yes' ? 'check' : 'link'} onClick={copy}>
          {copied === 'yes' ? 'Copied' : 'Copy link'}
        </Button>
      )}
    </div>
  );
}

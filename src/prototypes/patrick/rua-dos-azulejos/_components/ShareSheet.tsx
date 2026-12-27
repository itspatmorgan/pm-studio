// Sends the street: all of it in one long picture, and its link.
import { useEffect, useState } from 'react';
import { Button } from '@/systems/material/components/button';
import { IconButton } from '@/systems/material/components/icon-button';
import { useCopyLink } from '../_lib/useCopyLink';
import styles from './StreetApp.module.css';

interface ShareSheetProps {
  link: string;
  /** Draws the street from end to end. */
  drawStreet: () => Promise<string>;
  onClose: () => void;
}

export function ShareSheet({ link, drawStreet, onClose }: ShareSheetProps) {
  const { copied, copy } = useCopyLink(link);
  const [picture, setPicture] = useState<string | null>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: drawn once, as the street is when this opens.
  useEffect(() => {
    let open = true;
    drawStreet().then(
      url => open && setPicture(url),
      () => {},
    );
    return () => {
      open = false;
    };
  }, []);

  return (
    <div className={styles.inspectInner}>
      <div className={styles.wholeStreet}>
        {picture && <img src={picture} alt="The whole street, from its sign to the lookout" draggable={false} />}
      </div>
      <div className={styles.inspectHeader}>
        <div>
          <h2 className={`${styles.inspectTitle} text-title-large`}>Share the street</h2>
          <p className={`${styles.inspectMeaning} text-body-medium`}>Anyone with the link can walk it, and design a house of their own.</p>
        </div>
        <IconButton icon="close" label="Back to street" onClick={onClose} />
      </div>
      <div className={`${styles.shareLink} text-body-medium`}>
        <a href={link} target="_blank" rel="noreferrer">
          {link.replace(/^https?:\/\//, '')}
        </a>
        <Button icon={copied === 'yes' ? 'check' : 'link'} onClick={copy}>
          {copied === 'yes' ? 'Copied' : 'Copy link'}
        </Button>
      </div>
      {copied === 'failed' && (
        <p role="alert" className={`${styles.inspectMeaning} text-body-medium`}>
          The link couldn’t be copied here. Select it above instead.
        </p>
      )}
    </div>
  );
}

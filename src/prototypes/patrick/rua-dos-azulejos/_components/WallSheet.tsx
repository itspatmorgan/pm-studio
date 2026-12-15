// About the house beside the sign: today's, one from a link, or your own, finished and ready to send.
import { useState } from 'react';
import { Button } from '@/systems/material/components/button';
import { IconButton } from '@/systems/material/components/icon-button';
import { TextField } from '@/systems/material/components/text-field';
import { type HouseChoice, houseName } from '../_data/houseChoice';
import { MOST_NAME } from '../_data/houseLink';
import styles from './StreetApp.module.css';

interface WallSheetProps {
  whose: 'today' | 'guest' | 'mine';
  choice: HouseChoice;
  name: string;
  /** Why it's today's house. */
  why: string | null;
  /** The link to it, when it's yours to send. */
  link: string;
  onName: (name: string) => void;
  onPostcard: () => void;
  onMake: () => void;
  onEdit: () => void;
  /** Builds it with the model, where that's possible. */
  onBuild: (() => void) | null;
  onClose: () => void;
}

export function WallSheet({
  whose,
  choice,
  name,
  why,
  link,
  onName,
  onPostcard,
  onMake,
  onEdit,
  onBuild,
  onClose,
}: WallSheetProps) {
  const [copied, setCopied] = useState<'yes' | 'failed' | null>(null);
  const title = whose === 'mine' ? 'Your house' : whose === 'today' ? 'Today’s house' : name ? `${name}’s house` : 'A house for you';
  const about =
    whose === 'mine'
      ? 'Send it to someone, and they’ll find it here on the street.'
      : whose === 'today'
        ? `${why ? `${why} ` : ''}This house gets new tiles every day.`
        : 'Someone tiled this house and sent it to you.';

  return (
    <div className={styles.inspectInner}>
      <div className={styles.inspectHeader}>
        <div className={styles.inspectTitleGroup}>
          <h2 className={styles.inspectTitle}>{title}</h2>
          <span className={styles.originBadge}>{houseName(choice)}</span>
        </div>
        <IconButton icon="close" label="Back to street" onClick={onClose} />
      </div>
      <p className={styles.inspectMeaning}>{about}</p>
      {whose === 'mine' && (
        <TextField
          label="Your name, if you like"
          value={name}
          maxLength={MOST_NAME}
          autoComplete="off"
          onChange={event => {
            setCopied(null);
            onName(event.target.value);
          }}
        />
      )}
      {copied === 'failed' && (
        <p role="alert" className={styles.wallLink}>
          The link couldn’t be copied. Here it is: <a href={link}>{link}</a>
        </p>
      )}
      <div className={styles.wallActions}>
        {whose === 'mine' ? (
          <>
            <Button variant="text" onClick={onEdit}>
              Edit
            </Button>
            {onBuild && (
              <Button variant="text" onClick={onBuild}>
                Build with Nano Banana
              </Button>
            )}
            <Button variant="outlined" icon="download" onClick={onPostcard}>
              Postcard
            </Button>
            <Button
              icon={copied === 'yes' ? 'check' : 'link'}
              onClick={() =>
                navigator.clipboard.writeText(link).then(
                  () => setCopied('yes'),
                  () => setCopied('failed'),
                )
              }
            >
              {copied === 'yes' ? 'Copied' : 'Copy link'}
            </Button>
          </>
        ) : (
          <>
            <Button variant="outlined" icon="download" onClick={onPostcard}>
              Postcard
            </Button>
            <Button icon="add_home" onClick={onMake}>
              Make your own
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

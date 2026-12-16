// About the first house once it's designed: your own, finished and ready to send, or one from a link.
import { Button } from '@/systems/material/components/button';
import { IconButton } from '@/systems/material/components/icon-button';
import { TextField } from '@/systems/material/components/text-field';
import { type HouseChoice, houseName } from '../_data/houseChoice';
import { MOST_NAME } from '../_data/houseLink';
import { useCopyLink } from '../_lib/useCopyLink';
import styles from './StreetApp.module.css';

interface WallSheetProps {
  whose: 'guest' | 'mine';
  choice: HouseChoice;
  name: string;
  /** The link to it, when it's yours to send. */
  link: string;
  onName: (name: string) => void;
  onPostcard: () => void;
  onMake: () => void;
  onEdit: () => void;
  /** Moves it along the street, so the blank house is free for the next. */
  onAnother: () => void;
  onStartOver: () => void;
  /** Builds it with the model, where that's possible. */
  onBuild: (() => void) | null;
  /** Puts it in line to be built later. */
  onQueue: (() => void) | null;
  onClose: () => void;
}

export function WallSheet({
  whose,
  choice,
  name,
  link,
  onName,
  onPostcard,
  onMake,
  onEdit,
  onAnother,
  onStartOver,
  onBuild,
  onQueue,
  onClose,
}: WallSheetProps) {
  const { copied, copy, reset } = useCopyLink(link);
  const title = whose === 'mine' ? 'Your house' : name ? `${name}’s house` : 'A house for you';
  const about =
    whose === 'mine'
      ? 'Send it to someone, and they’ll find it here on the street.'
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
            reset();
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
            <Button variant="outlined" icon="mail" onClick={onPostcard}>
              Postcard
            </Button>
            <Button
              icon={copied === 'yes' ? 'check' : 'link'}
              onClick={copy}
            >
              {copied === 'yes' ? 'Copied' : 'Copy link'}
            </Button>
            <Button variant="tonal" icon="add" className={styles.wallWide} onClick={onAnother}>
              Add another house
            </Button>
            <div className={styles.wallMore}>
              <Button variant="text" onClick={onEdit}>
                Edit
              </Button>
              <Button variant="text" onClick={onStartOver}>
                Start over
              </Button>
              {onBuild && (
                <Button variant="text" onClick={onBuild}>
                  Build with Nano Banana
                </Button>
              )}
              {onQueue && (
                <Button variant="text" onClick={onQueue}>
                  Add to queue
                </Button>
              )}
            </div>
          </>
        ) : (
          <>
            <Button variant="outlined" icon="mail" onClick={onPostcard}>
              Postcard
            </Button>
            <Button icon="format_paint" onClick={onMake}>
              Design your own
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

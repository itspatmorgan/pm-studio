// About the first house once it's designed: your own, ready to build or send to the street, or one from a link.
import { Button } from '@/systems/material/components/button';
import { IconButton } from '@/systems/material/components/icon-button';
import { TextField } from '@/systems/material/components/text-field';
import { type HouseChoice, houseName } from '../_data/houseChoice';
import { MOST_NAME } from '../_data/houseLink';
import styles from './StreetApp.module.css';

/** How a design gets onto the street: built here with Nano Banana, or sent for Patrick to build. */
export type NextStep =
  | { kind: 'build'; onBuild: () => void; /** Houses this person can still build, or null for no limit. */ left: number | null }
  | { kind: 'send'; onSend: () => void; isSending: boolean; error: string | null };

interface WallSheetProps {
  whose: 'guest' | 'mine';
  choice: HouseChoice;
  name: string;
  onName: (name: string) => void;
  onPostcard: () => void;
  onMake: () => void;
  onEdit: () => void;
  /** Clears the design and leaves the blank house, with a moment to undo it. */
  onStartOver: () => void;
  next: NextStep;
  onClose: () => void;
}

export function WallSheet({
  whose,
  choice,
  name,
  onName,
  onPostcard,
  onMake,
  onEdit,
  onStartOver,
  next,
  onClose,
}: WallSheetProps) {
  // The wall can't show a tile that's only in words, so the card says what they asked for.
  const words = whose === 'mine' && choice.subject === 'own' && !choice.drawing ? choice.words.trim() : '';
  const title = whose === 'mine' ? 'Your house' : name ? `${name}’s house` : 'A house for you';
  const about =
    whose === 'guest'
      ? 'Someone designed this house for you.'
      : next.kind === 'build'
        ? `${words ? 'Build it to see your tile painted, and it' : 'Build it, and it'} joins the street for everyone.${next.left === null ? '' : ` You can build ${next.left} more.`}`
        : 'Send it in, and it could join the street.';

  return (
    <div className={styles.inspectInner}>
      <div className={styles.inspectHeader}>
        <div className={styles.inspectTitleGroup}>
          <h2 className={styles.inspectTitle}>{title}</h2>
          <p className={`${styles.origin} line-clamp-2`}>{words ? `“${words}” in ${houseName(choice)}` : houseName(choice)}</p>
        </div>
        <IconButton icon="close" label="Back to street" onClick={onClose} />
      </div>
      <p className={styles.inspectMeaning}>{about}</p>
      {whose === 'mine' && (
        <TextField
          label="Your name"
          supportingText="Optional. Shown on your house."
          value={name}
          maxLength={MOST_NAME}
          autoComplete="off"
          onChange={event => onName(event.target.value)}
        />
      )}
      {whose === 'mine' && next.kind === 'send' && next.error && (
        <p role="alert" className={styles.wallLink}>
          {next.error}
        </p>
      )}
      {whose === 'mine' ? (
        <div className={styles.wallActions}>
          {next.kind === 'build' ? (
            <Button icon="construction" className={styles.wallWide} disabled={next.left === 0} onClick={next.onBuild}>
              Build with Nano Banana
            </Button>
          ) : (
            <Button icon="send" className={styles.wallWide} disabled={next.isSending} onClick={next.onSend}>
              {next.isSending ? 'Sending…' : 'Send to the street'}
            </Button>
          )}
          <div className={styles.wallMore}>
            <Button variant="text" onClick={onEdit}>
              Keep editing
            </Button>
            <Button variant="text" onClick={onStartOver}>
              Start over
            </Button>
          </div>
        </div>
      ) : (
        <div className={styles.wallActions}>
          <Button variant="outlined" icon="mail" onClick={onPostcard}>
            Postcard
          </Button>
          <Button icon="format_paint" onClick={onMake}>
            Design your own
          </Button>
        </div>
      )}
    </div>
  );
}

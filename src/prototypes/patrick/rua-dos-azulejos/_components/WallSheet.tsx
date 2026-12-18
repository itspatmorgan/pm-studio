// About the first house once it's designed: your own, ready to build or send to the street, or one from a link.
import { Button } from '@/systems/material/components/button';
import { IconButton } from '@/systems/material/components/icon-button';
import { TextField } from '@/systems/material/components/text-field';
import { type HouseChoice, houseName } from '../_data/houseChoice';
import { MOST_NAME } from '../_data/houseLink';
import { useCopyLink } from '../_lib/useCopyLink';
import styles from './StreetApp.module.css';

/** How a design gets onto the street: built here with Nano Banana, or sent for Patrick to build. */
export type NextStep =
  | { kind: 'build'; onBuild: () => void; /** Houses this person can still build, or null for no limit. */ left: number | null }
  | { kind: 'send'; onSend: () => void; isSending: boolean; error: string | null };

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
  onStartOver: () => void;
  next: NextStep;
  /** Puts it in line to be built later, in the maker's studio. */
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
  onStartOver,
  next,
  onQueue,
  onClose,
}: WallSheetProps) {
  const { copied, copy, reset } = useCopyLink(link);
  const title = whose === 'mine' ? 'Your house' : name ? `${name}’s house` : 'A house for you';
  const words = choice.subject === 'own' && !choice.drawing && choice.words.trim();
  const about =
    whose === 'guest'
      ? 'Someone tiled this house and sent it to you.'
      : next.kind === 'build'
        ? `Build it and it joins the street for everyone${words ? ', painted from your words' : ''}.${
            next.left === null ? '' : ` You can build ${next.left} more.`
          }`
        : `Send it to the street, and Patrick builds it with Nano Banana${words ? ' from your words' : ''}, with your name on it.`;

  return (
    <div className={styles.inspectInner}>
      <div className={styles.inspectHeader}>
        <div className={styles.inspectTitleGroup}>
          <h2 className={styles.inspectTitle}>{title}</h2>
          <p className={styles.origin}>{houseName(choice)}</p>
        </div>
        <IconButton icon="close" label="Back to street" onClick={onClose} />
      </div>
      <p className={styles.inspectMeaning}>{about}</p>
      {whose === 'mine' && (
        <TextField
          label="Your name, for the street"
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
      {whose === 'mine' && next.kind === 'send' && next.error && (
        <p role="alert" className={styles.wallLink}>
          {next.error}
        </p>
      )}
      <div className={styles.wallActions}>
        {whose === 'mine' ? (
          <>
            {next.kind === 'build' ? (
              <Button icon="construction" className={styles.wallWide} disabled={next.left === 0} onClick={next.onBuild}>
                Build with Nano Banana
              </Button>
            ) : (
              <Button icon="send" className={styles.wallWide} disabled={next.isSending} onClick={next.onSend}>
                {next.isSending ? 'Sending…' : 'Send to the street'}
              </Button>
            )}
            <Button variant="outlined" icon={copied === 'yes' ? 'check' : 'link'} onClick={copy}>
              {copied === 'yes' ? 'Copied' : 'Copy link'}
            </Button>
            <Button variant="outlined" icon="mail" onClick={onPostcard}>
              Postcard
            </Button>
            <div className={styles.wallMore}>
              <Button variant="text" onClick={onEdit}>
                Edit
              </Button>
              <Button variant="text" onClick={onStartOver}>
                Start over
              </Button>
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

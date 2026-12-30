// One post of the thread as X draws it: its words, changed where they are, over its film.
import { Link } from '@module/prototypes';
import { type MouseEvent, useEffect, useRef, useState } from 'react';
import { Bookmark02Icon, BubbleChatIcon, FavouriteIcon, RepeatIcon, VolumeHighIcon, VolumeOffIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import type { FilmVersion } from '../versions';
import type { Status } from './posts';
import styles from './Thread.module.css';
import { LIMIT, postLength, postParts } from './words';

const ACTIONS = [BubbleChatIcon, RepeatIcon, FavouriteIcon, Bookmark02Icon];
const SAID: Record<Status, string> = { saving: 'Saving', saved: 'Saved', unsaved: 'Not saved. Trying again.' };
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

/** Whose thread it is, as X shows them. */
export type Author = { name: string; handle: string; picture: string };

export function Post({ id, by, words, status, film, sound, onSound, onPress, onWrite }: {
  id: string;
  by: Author;
  words: string;
  status?: Status;
  film?: FilmVersion;
  sound: boolean;
  onSound(on: boolean): void;
  onPress(film: HTMLVideoElement): void;
  onWrite(words: string): void;
}) {
  const length = postLength(words.trim());
  return (
    <article className={styles.post} aria-label={film?.name ?? id} data-post={id}>
      <img className={styles.who} src={by.picture} alt="" />
      <div>
        <div className={styles.by}>
          <b>{by.name}</b>
          <span>@{by.handle}</span>
        </div>
        <Words words={words} label={film?.name ?? id} editable={import.meta.env.DEV} onChange={onWrite} />
        {film ? <Clip film={film} sound={sound} onSound={onSound} onPress={onPress} /> : <p className={styles.none}>Not filmed yet</p>}
        <div className={styles.does}>
          {ACTIONS.map((icon, i) => (
            <HugeiconsIcon key={i} icon={icon} size={18} />
          ))}
        </div>
      </div>
      <div className={styles.which}>
        {film && <Link to={film.path}>{film.name}</Link>}
        <span className={length > LIMIT ? styles.wrong : undefined}>
          {length} of {LIMIT}
        </span>
        <span role="status" className={status === 'unsaved' ? styles.wrong : undefined}>
          {status && SAID[status]}
        </span>
      </div>
    </article>
  );
}

/** Where in the words a click on them landed: a link holds more than it shows. */
function placeOf(shown: HTMLElement, { clientX, clientY }: MouseEvent, words: string) {
  const at = document.caretPositionFromPoint?.(clientX, clientY);
  if (!at) return words.length;
  let before = 0;
  for (const [i, part] of postParts(words).entries()) {
    const drawn = shown.childNodes[i];
    if (drawn === at.offsetNode) return before + at.offset;
    before += part.source.length;
    if (drawn?.contains(at.offsetNode)) return before;
  }
  return before;
}

function Words({ words, label, editable, onChange }: { words: string; label: string; editable: boolean; onChange(words: string): void }) {
  const [caret, setCaret] = useState<number | null>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (caret === null) return;
    box.current?.focus({ preventScroll: true });
    box.current?.setSelectionRange(caret, caret);
  }, [caret]);
  if (caret !== null)
    return (
      <textarea
        ref={box}
        className={styles.box}
        aria-label={`Words of ${label}`}
        rows={1}
        value={words}
        onChange={event => onChange(event.target.value)}
        onKeyDown={event => {
          if (event.key === 'Escape') event.currentTarget.blur();
        }}
        onBlur={() => {
          // Another window came to the front: the words are still being written.
          if (!document.hasFocus()) return;
          setCaret(null);
        }}
      />
    );
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: a button can't hold the links a post does. It takes focus and Enter.
    <div
      className={styles.words}
      data-empty={editable ? 'Write this post' : 'Not written yet'}
      title={editable ? 'Click to edit' : undefined}
      tabIndex={editable ? 0 : undefined}
      onClick={event => {
        if (editable && !(event.target as Element).closest('a') && getSelection()?.isCollapsed) setCaret(placeOf(event.currentTarget, event, words));
      }}
      onKeyDown={event => {
        if (!editable || event.key !== 'Enter' || event.target !== event.currentTarget) return;
        event.preventDefault();
        setCaret(words.length);
      }}
    >
      {postParts(words.trim()).map(({ text, href }, i) =>
        href ? (
          <a key={i} href={href} target='_blank' rel='noreferrer'>
            {text}
          </a>
        ) : (
          text
        ),
      )}
    </div>
  );
}

function Clip({ film, sound, onSound, onPress }: { film: FilmVersion; sound: boolean; onSound(on: boolean): void; onPress(film: HTMLVideoElement): void }) {
  const [left, setLeft] = useState(0);
  const say = (film: HTMLVideoElement) => setLeft(Math.max(0, film.duration - film.currentTime || 0));
  return (
    <div className={styles.film}>
      <video
        src={film.src}
        aria-label={film.name}
        muted={!sound}
        loop
        playsInline
        preload="metadata"
        onLoadedMetadata={event => say(event.currentTarget)}
        onTimeUpdate={event => say(event.currentTarget)}
        onClick={event => onPress(event.currentTarget)}
      />
      <span className={styles.left}>{clock(left)}</span>
      <button type="button" className={styles.sound} aria-label={sound ? 'Mute' : 'Unmute'} onClick={() => onSound(!sound)}>
        <HugeiconsIcon icon={sound ? VolumeHighIcon : VolumeOffIcon} size={18} />
      </button>
    </div>
  );
}

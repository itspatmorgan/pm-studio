// A set of films as the thread it will be on X: each film under its post's words, playing as it reaches the middle of the
// page. The words are changed where they are, and saved to the post's own file (words.md) as they're typed.
import { Bookmark02Icon, Comment01Icon, FavouriteIcon, RepeatIcon, VolumeHighIcon, VolumeOffIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { type MouseEvent, useEffect, useRef, useState } from 'react';
import { cn } from '#studio/runtime';
import type { By, FilmFolder, FilmInWork, WordsAnswer } from './films.ts';
import { LIMIT, postLength, postParts } from './post.ts';
import styles from './Thread.module.css';
import { useWords } from './useWords.ts';

const ACTIONS = [Comment01Icon, RepeatIcon, FavouriteIcon, Bookmark02Icon];

export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

type Save = (name: string, words: string, was: string) => Promise<WordsAnswer>;

export function Thread({ folder, at, editable, src, onSave }: { folder: FilmFolder; at?: string; editable: boolean; src(address: string): string; onSave: Save }) {
  const [sound, setSound] = useState(false);
  const posts = useRef<HTMLDivElement>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: only when the page is opened at a post.
  useEffect(() => {
    if (at) posts.current?.querySelector(`[data-post="${CSS.escape(at)}"]`)?.scrollIntoView();
  }, [at]);

  // Plays the first film at the top of the page, then the one nearest the middle.
  useEffect(() => {
    let current: HTMLVideoElement | undefined;
    const choose = () => {
      const films = [...(posts.current?.querySelectorAll('video') ?? [])];
      const top = films[0]?.getBoundingClientRect().top ?? 0;
      const middle = top > 0 && top < innerHeight / 2 ? 0 : innerHeight / 2;
      const seen = films
        .map(film => ({ film, box: film.getBoundingClientRect() }))
        .filter(({ box }) => box.top < innerHeight - box.height / 3 && box.bottom > box.height / 3)
        .sort((a, b) => Math.abs((a.box.top + a.box.bottom) / 2 - middle) - Math.abs((b.box.top + b.box.bottom) / 2 - middle));
      const next = seen[0]?.film;
      if (next === current) return;
      current?.pause();
      current = next;
      if (!current) return;
      current.currentTime = 0;
      // A browser may refuse sound nobody pressed for since the page loaded.
      current.play().catch((error: Error) => error.name === 'NotAllowedError' && setSound(false));
    };
    choose();
    // The page scrolls inside the window, so its scrolling is heard on the way down.
    addEventListener('scroll', choose, { passive: true, capture: true });
    addEventListener('resize', choose);
    return () => {
      removeEventListener('scroll', choose, { capture: true });
      removeEventListener('resize', choose);
    };
  }, []);

  const press = (film: HTMLVideoElement) => {
    if (!film.paused) return film.pause();
    for (const other of posts.current?.querySelectorAll('video') ?? []) if (other !== film) other.pause();
    void film.play();
  };

  return (
    <div className={styles.thread}>
      <div ref={posts} className={styles.posts}>
        {folder.films.map(film => (
          <Post key={film.name} film={film} by={folder.by} editable={editable} src={src} onSave={onSave} sound={sound} onSound={setSound} onPress={press} />
        ))}
      </div>
    </div>
  );
}

type PostProps = {
  film: FilmInWork;
  by: By;
  editable: boolean;
  src(address: string): string;
  onSave: Save;
  sound: boolean;
  onSound(on: boolean): void;
  onPress(film: HTMLVideoElement): void;
};

function Post({ film, by, editable, src, onSave, sound, onSound, onPress }: PostProps) {
  const { words, standing, change, settle, store } = useWords(film.words, (next, was) => onSave(film.name, next, was));
  const length = postLength(words.trim());
  return (
    <article className={styles.post} aria-label={film.label} data-post={film.name}>
      {by.picture ? <img className={styles.who} src={by.picture} alt='' /> : <div className={styles.who} aria-hidden>{by.name.charAt(0)}</div>}
      <div>
        <div className={styles.by}>
          <b>{by.name}</b>
          {by.handle && <span>@{by.handle}</span>}
        </div>
        <Words words={words} label={film.label} editable={editable} onChange={change} onDone={store} />
        <Clip film={film} src={src} sound={sound} onSound={onSound} onPress={onPress} />
        <div className={styles.does} aria-hidden>
          {ACTIONS.map((icon, i) => (
            <HugeiconsIcon key={i} icon={icon} size={18} />
          ))}
        </div>
      </div>
      <div className={styles.which}>
        <span>{film.label}</span>
        {film.stage !== 'Final cut' && <span>{film.stage}</span>}
        <span className={cn(length > LIMIT && styles.wrong)}>
          {length} of {LIMIT}
        </span>
        <span role='status' className={cn((standing === 'failed' || standing === 'changed') && styles.wrong)}>
          {standing === 'saving' && 'Saving'}
          {standing === 'saved' && 'Saved'}
          {standing === 'failed' && 'Not saved. Trying again.'}
          {standing === 'changed' && 'Changed in its file too.'}
        </span>
        {standing === 'changed' && (
          <>
            <button type='button' onClick={() => settle('mine')}>
              Keep mine
            </button>
            <button type='button' onClick={() => settle('file')}>
              Use the file’s
            </button>
          </>
        )}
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

function Words({ words, label, editable, onChange, onDone }: { words: string; label: string; editable: boolean; onChange(words: string): void; onDone(): void }) {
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
          onDone();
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

function Clip({ film, src, sound, onSound, onPress }: Pick<PostProps, 'film' | 'src' | 'sound' | 'onSound' | 'onPress'>) {
  const [left, setLeft] = useState(film.length);
  if (!film.video)
    return <div className={styles.film}>{film.picture ? <img src={src(film.picture)} alt={`Storyboard of ${film.label}`} /> : <p className={styles.none}>Not filmed yet</p>}</div>;
  return (
    <div className={styles.film}>
      <video
        src={src(film.video)}
        poster={film.picture && src(film.picture)}
        aria-label={film.about || film.label}
        muted={!sound}
        loop
        playsInline
        preload='none'
        onTimeUpdate={({ currentTarget }) => setLeft(Math.max(0, film.length - currentTarget.currentTime))}
        onClick={event => onPress(event.currentTarget)}
      />
      <span className={styles.left}>{clock(left)}</span>
      {film.sound && (
        <button type='button' className={styles.sound} aria-label={sound ? 'Mute' : 'Unmute'} onClick={() => onSound(!sound)}>
          <HugeiconsIcon icon={sound ? VolumeHighIcon : VolumeOffIcon} size={17} />
        </button>
      )}
    </div>
  );
}

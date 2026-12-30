// Films as the thread they're for on X, each under its post. In a local studio, click a post's words to change them.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { FinishedFilm } from './films';
import { type Author, Post } from './Post';
import type { Posts } from './posts';
import styles from './Thread.module.css';

export function Thread({ by, posts: store, films }: {
  by: Author;
  /** Its posts, in order, by their films' names. */
  posts: Posts;
  films(name: string): FinishedFilm | undefined;
}) {
  const { posts, status } = useSyncExternalStore(store.subscribe, store.now);
  const [sound, setSound] = useState(false);
  const list = useRef<HTMLDivElement>(null);

  // Plays the first film at the top of the page, then the one nearest the middle.
  useEffect(() => {
    let current: HTMLVideoElement | undefined;
    const choose = () => {
      const films = [...(list.current?.querySelectorAll('video') ?? [])];
      // A film loads once it's within a screen of being seen, and stays: nobody downloads what they never scroll to.
      for (const film of films) {
        const { top, bottom } = film.getBoundingClientRect();
        if (!film.src && film.dataset.src && top < innerHeight * 2 && bottom > -innerHeight) film.src = film.dataset.src;
      }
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
    for (const other of list.current?.querySelectorAll('video') ?? []) if (other !== film) other.pause();
    void film.play();
  };

  return (
    <main className={styles.thread}>
      <div ref={list} className={styles.posts}>
        {Object.entries(posts).map(([id, words]) => (
          <Post key={id} id={id} by={by} words={words} status={status[id]} film={films(id)} sound={sound} onSound={setSound} onPress={press} onWrite={next => store.write(id, next)} />
        ))}
      </div>
    </main>
  );
}

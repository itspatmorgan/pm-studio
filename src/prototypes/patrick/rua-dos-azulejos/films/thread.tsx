/** @studio-id k3wmmqb3n651hs37 */
// The films as the thread they're for on X, each under its post. In a local studio, click a post's words to change them: they're kept
// in _thread/posts.json. Each post plays its film's newest version.
import { useEffect, useRef, useState } from 'react';
import { Post, type PostFilm } from '../_thread/Post';
import { usePosts } from '../_thread/posts';
import styles from '../_thread/Thread.module.css';

const made = import.meta.glob<string>('../hosted-media/films/*.mp4', { eager: true, import: 'default', query: '?url' });

/** A film's newest version, by its visual's name: films/hook is hook-v01.mp4, hook-v02.mp4… */
function newestOf(id: string): PostFilm | undefined {
  const versions = Object.keys(made).flatMap(file => {
    const [, name, version] = /([\w-]+)-v(\d+)\.mp4$/.exec(file) ?? [];
    return name === id ? [{ file, version: version! }] : [];
  });
  const newest = versions.sort((a, b) => Number(b.version) - Number(a.version))[0];
  const name = id.replaceAll('-', ' ');
  return newest && { src: made[newest.file]!, path: `films/${id}/v${newest.version}`, name: name.charAt(0).toUpperCase() + name.slice(1) };
}

export default function Thread() {
  const { posts, status } = usePosts();
  const [sound, setSound] = useState(false);
  const list = useRef<HTMLDivElement>(null);

  // Plays the first film at the top of the page, then the one nearest the middle.
  useEffect(() => {
    let current: HTMLVideoElement | undefined;
    const choose = () => {
      const films = [...(list.current?.querySelectorAll('video') ?? [])];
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
          <Post key={id} id={id} words={words} status={status[id]} film={newestOf(id)} sound={sound} onSound={setSound} onPress={press} />
        ))}
      </div>
    </main>
  );
}

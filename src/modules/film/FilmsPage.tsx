// A prototype's Films page (/prototypes/<prototype>/films, under Overview): the films being worked on, each as the newest
// thing made of it, and for a set, the thread they're for (Thread.tsx). `?thread=<folder>` opens a thread, and `&post=` one post.
import { Link, useNavigate, useRouterState } from '@tanstack/react-router';
import { PlayIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, Empty, EmptyDescription, EmptyHeader, EmptyTitle, Tabs, TabsContent, TabsList, TabsTrigger } from '#studio/components';
import { callModule, canChangePrototype, type Prototype, useMe } from '#studio/data';
import { PageScroll } from '#studio/ui';
import { FILMS_CHANGED, type FilmFolder, type FilmInWork, type WordsAnswer } from './films.ts';
import { clock, Thread } from './Thread.tsx';

const ALL = 'films';
const src = (address: string) => `${import.meta.env.BASE_URL}${address}`;

function useFilms(proto: Prototype) {
  const { contributorKey: contributor, id: prototype } = proto;
  const [folders, setFolders] = useState<FilmFolder[]>();
  const [problem, setProblem] = useState('');
  const asked = useRef(0);
  const load = useCallback(async () => {
    const ask = ++asked.current;
    try {
      const answer = await callModule<{ folders: FilmFolder[] }>('film', 'list', { contributor, prototype });
      if (ask !== asked.current) return;
      setFolders(answer.folders);
      setProblem('');
    } catch (error) {
      if (ask === asked.current) setProblem((error as Error).message);
    }
  }, [contributor, prototype]);
  useEffect(() => {
    void load();
    // A film is made outside the studio, so it's looked for again on coming back to the page.
    addEventListener('focus', load);
    import.meta.hot?.on(FILMS_CHANGED, load);
    return () => {
      removeEventListener('focus', load);
      import.meta.hot?.off(FILMS_CHANGED, load);
    };
  }, [load]);
  const save = (place: string) => (name: string, words: string, was: string) =>
    callModule<WordsAnswer>('film', 'words', { contributor, prototype, place, name, words, was });
  return { folders, problem, load, save };
}

export function FilmsPage({ proto }: { proto: Prototype }) {
  const { folders, problem, load, save } = useFilms(proto);
  const editable = canChangePrototype(proto, useMe());
  const navigate = useNavigate();
  const { search, pathname } = useRouterState().location;
  const { thread, post } = search as { thread?: string; post?: string };
  const sets = folders?.filter(folder => folder.isSet) ?? [];
  const open = sets.find(set => set.place === thread);
  const single = folders?.filter(folder => !folder.isSet).flatMap(folder => folder.films) ?? [];

  return (
    <PageScroll>
      <div className='mx-auto w-full max-w-5xl px-6 pt-12 pb-16'>
        <h1 className='text-2xl font-semibold tracking-tight text-foreground'>Films</h1>
        <p className='mt-0.5 mb-6 text-sm leading-6 text-muted-foreground'>The films being worked on, and the thread they’re for. Shown only on this computer.</p>
        {problem && (
          <div role='alert' className='mb-6 flex items-center gap-3 text-sm'>
            {problem}
            <Button size='sm' variant='outline' onClick={() => void load()}>
              Try again
            </Button>
          </div>
        )}
        {folders && !folders.length && (
          <Empty>
            <EmptyHeader>
              <EmptyTitle>No films yet</EmptyTitle>
              <EmptyDescription>Ask your agent to film this prototype.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
        {!!folders?.length && (
          <Tabs value={open?.place ?? ALL} onValueChange={value => void navigate({ to: pathname, search: value === ALL ? {} : { thread: value } } as never)}>
            {!!sets.length && (
              <TabsList className='mb-6'>
                <TabsTrigger value={ALL} className='px-3'>
                  Films
                </TabsTrigger>
                {sets.map(set => (
                  <TabsTrigger key={set.place} value={set.place} className='px-3'>
                    {set.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            )}
            <TabsContent value={ALL}>
              {sets.map(set => (
                <Films key={set.place} heading={single.length || sets.length > 1 ? set.label : undefined} films={set.films} thread={set} pathname={pathname} />
              ))}
              {!!single.length && <Films heading={sets.length ? 'On their own' : undefined} films={single} pathname={pathname} />}
            </TabsContent>
            {open && (
              <TabsContent value={open.place}>
                <Thread key={open.place} folder={open} at={post} editable={editable} src={src} onSave={save(open.place)} />
              </TabsContent>
            )}
          </Tabs>
        )}
      </div>
    </PageScroll>
  );
}

function Films({ heading, films, thread, pathname }: { heading?: string; films: FilmInWork[]; thread?: FilmFolder; pathname: string }) {
  return (
    <section className='mb-12'>
      {heading && <h2 className='mb-4 text-base font-medium text-foreground'>{heading}</h2>}
      <ul className='grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-x-6 gap-y-8'>
        {films.map(film => (
          <li key={film.name + film.label}>
            <Screen film={film} />
            <h3 className='mt-3 text-sm font-medium text-foreground'>{film.label}</h3>
            {film.about && <p className='mt-1 text-sm text-muted-foreground'>{film.about}</p>}
            <p className='mt-1 flex flex-wrap gap-x-2 text-sm text-muted-foreground tabular-nums'>
              <span>
                {film.stage}, {clock(film.length)}
              </span>
              {thread && (
                <Link to={pathname} search={{ thread: thread.place, post: film.name } as never} className='text-foreground underline underline-offset-3 hover:no-underline'>
                  Show in thread
                </Link>
              )}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

const SCREEN = 'relative block aspect-video w-full overflow-hidden rounded-lg bg-muted ring-1 ring-foreground/10 outline-none';

/** The newest thing made of a film: it plays here, with its sound, one at a time. */
function Screen({ film }: { film: FilmInWork }) {
  const [playing, setPlaying] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  if (!film.video)
    return (
      <div className={SCREEN}>
        {film.picture ? (
          <img src={src(film.picture)} alt={`First shot of ${film.label}`} className='size-full object-contain' />
        ) : (
          <p className='grid size-full place-items-center text-sm text-muted-foreground'>Not filmed yet</p>
        )}
      </div>
    );
  return (
    <div className={SCREEN}>
      <video
        ref={video}
        src={src(film.video)}
        poster={film.picture && src(film.picture)}
        aria-label={film.about || film.label}
        controls={playing}
        playsInline
        preload='none'
        className='size-full object-contain'
        onPlay={({ currentTarget }) => {
          for (const other of document.querySelectorAll('video')) if (other !== currentTarget) other.pause();
        }}
      />
      {!playing && (
        <button
          type='button'
          aria-label={`Play ${film.label}`}
          className='group absolute inset-0 grid place-items-center rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset'
          onClick={() => {
            setPlaying(true);
            void video.current?.play();
          }}
        >
          <span className='grid size-10 place-items-center rounded-lg bg-background/85 text-foreground transition-colors group-hover:bg-background'>
            <HugeiconsIcon icon={PlayIcon} size={18} aria-hidden />
          </span>
        </button>
      )}
    </div>
  );
}

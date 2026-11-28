// The /visuals index. It keeps the Prototypes gallery's frame (title, a line of what it is, search on the right) so the
// two read as one product, and lists what Prototypes lists: projects. A project is the work a set of visuals is for
// (a case study, a product, a series), and each tile is one project, drawn as its lead visual fitted
// into a frame of one shape, in an even grid. Opening one opens the project, with its visuals and their versions in its navigation.
//
// Performance: a tile is drawn only while near the screen, and held still a moment after it draws, so a page of many
// projects costs about as much as a page of pictures. Pointing at one plays it.
import { Link, useNavigate, useSearch } from '@tanstack/react-router';
import { HugeiconsIcon } from '@hugeicons/react';
import { Cancel01Icon, Search01Icon } from '@hugeicons/core-free-icons';
import { allPrototypes, useManifest } from '#studio/data';
import { cn } from '#studio/runtime';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '#studio/components';
import { ContributorAvatar } from '#studio/ui';
import { Tiles, data, visualsOf, projectHref, useOrigins, useSize, useStable, type TileItem } from './shared.tsx';

export type IndexSearch = { q?: string };
export const validateIndexSearch = (search: Record<string, unknown>): IndexSearch =>
  typeof search.q === 'string' && search.q ? { q: search.q } : {};

function useSetSearch() {
  const navigate = useNavigate();
  return (next: IndexSearch, replace = false) =>
    void navigate({
      to: '/visuals' as never,
      search: ((current: IndexSearch) => validateIndexSearch({ ...current, ...next })) as never,
      replace,
    });
}

// The search box, as on the Prototypes gallery: short until used, wider while focused or holding a search.
function SearchBox({ value }: { value: string }) {
  const set = useSetSearch();
  return (
    <form
      role='search'
      onSubmit={e => e.preventDefault()}
      className={cn(
        'shrink-0 transition-[width] duration-200 ease-out motion-reduce:transition-none',
        value ? 'w-56' : 'w-36 focus-within:w-56',
      )}
    >
      <InputGroup>
        <InputGroupAddon>
          <HugeiconsIcon icon={Search01Icon} />
        </InputGroupAddon>
        <InputGroupInput
          name='q'
          inputMode='search'
          aria-label='Search visuals'
          placeholder='Search'
          value={value}
          onChange={e => set({ q: e.target.value }, true)}
        />
        {value && (
          <InputGroupAddon align='inline-end'>
            <InputGroupButton size='icon-xs' aria-label='Clear search' onClick={() => set({ q: '' }, true)}>
              <HugeiconsIcon icon={Cancel01Icon} />
            </InputGroupButton>
          </InputGroupAddon>
        )}
      </InputGroup>
    </form>
  );
}

const formatDate = (date: string) => {
  const d = new Date(`${date}T00:00:00`);
  return Number.isNaN(d.getTime()) ? date : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export function VisualsIndex() {
  const manifest = useManifest();
  const index = data(manifest);
  const search = validateIndexSearch(useSearch({ strict: false }) as Record<string, unknown>);
  // Each project with its lead visual, the first in its order that has a version.
  const projects = (index?.projects ?? [])
    .map(project => ({ project, visuals: index ? visualsOf(index, project).filter(p => p.versions.length) : [] }))
    .filter(p => p.visuals.length)
    .sort((a, b) => a.project.title.localeCompare(b.project.title));
  const covers = useStable(projects.map(p => p.visuals[0]!));
  const origins = useOrigins(manifest, covers);
  const [area, { width }] = useSize<HTMLDivElement>();
  if (!index) return null;
  const q = (search.q ?? '').trim().toLowerCase();
  const shown = projects.filter(
    ({ project, visuals }) =>
      !q ||
      [project.title, project.id, project.line, ...visuals.flatMap(p => [p.name, p.title])].some(f => f.toLowerCase().includes(q)),
  );
  // Under each tile, the same line as a prototype's card: who made it and when.
  // A project is a maintained section, whose manifest entry names its maintainers but carries no photo. The person is its
  // owner, so their name and photo come from an entry of their own with the same permanent owner id.
  const all = allPrototypes(manifest);
  const owners = new Map(all.filter(p => p.contributorKey === 'visuals').map(p => [p.id, p]));
  const people = new Map(
    all.filter(p => p.contributorKey !== 'visuals' && p.ownerContributorId).map(p => [p.ownerContributorId!, p]),
  );
  const items: TileItem[] = shown.map(({ project, visuals }) => {
    const owner = owners.get(project.id);
    const person = owner?.ownerContributorId ? people.get(owner.ownerContributorId) : undefined;
    const name = person?.contributor || owner?.contributor || owner?.contributorKey || '';
    return {
      key: project.id,
      visual: visuals[0]!,
      href: projectHref(project.id),
      title: project.title,
      meta: owner && (
        <>
          <ContributorAvatar name={name} github={person?.contributorGithub} avatar={person?.contributorAvatar} />
          <span className='truncate'>{name.split(' ')[0]}</span>
          {owner.created && <span className='shrink-0'>· {formatDate(owner.created)}</span>}
        </>
      ),
    };
  });
  return (
    <main className='mx-auto w-full max-w-5xl px-6 pt-12 pb-16'>
      <header className='mb-8'>
        <h1 className='text-2xl font-semibold tracking-tight text-foreground'>Visuals</h1>
        <div className='mt-0.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-3'>
          <p className='min-w-0 truncate text-sm leading-8 text-muted-foreground'>
            Brand and marketing images, like case study cards, social posts, and website art.
          </p>
          <SearchBox value={search.q ?? ''} />
        </div>
      </header>
      <div ref={area}>
        {!items.length ? (
          <div className='py-16 text-center'>
            <p className='mb-2 text-lg font-semibold text-foreground'>No matches</p>
            <p className='mb-4 text-sm text-muted-foreground'>Try a different search.</p>
            <Link to={'/visuals' as never} className='text-sm text-primary hover:underline'>
              View all visuals
            </Link>
          </div>
        ) : (
          <Tiles items={items} origins={origins} width={width} />
        )}
      </div>
    </main>
  );
}

// The /visuals index. It keeps the Prototypes gallery's frame (title, a line of what it is, search on the right) so the
// two read as one product, and lists what Prototypes lists: projects. A project is the work a set of visuals is for
// (a case study, a product, a series), and each tile is one project, drawn as its lead visual fitted
// into a frame of one shape, in an even grid. Opening one opens the project, with its visuals and their versions in its navigation.
//
// Performance: a tile is drawn only while near the screen, and held still a moment after it draws, so a page of many
// projects costs about as much as a page of pictures. Pointing at one plays it.
import { Link, useNavigate, useSearch } from '@tanstack/react-router';
import { HugeiconsIcon } from '@hugeicons/react';
import { Cancel01Icon, Image02Icon, Search01Icon } from '@hugeicons/core-free-icons';
import { allPrototypes, useManifest, useMe, type PrototypeInfo } from '#studio/data';
import { cn } from '#studio/runtime';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '#studio/components';
import { ArchivedHeading, Collection, CollectionCard, ContributorAvatar, ItemMenu, ItemRow, ViewToggle } from '#studio/ui';
import { Cover, data, visualsOf, projectHref, useOrigins, useStable } from './shared.tsx';
import { NewProjectButton } from './NewProjectDialog.tsx';
import type { Visual, VisualProject } from './visuals.ts';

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
  const me = useMe();
  const index = data(manifest);
  const search = validateIndexSearch(useSearch({ strict: false }) as Record<string, unknown>);
  // Every project, with its lead visual (the first in its order that has a version) for its cover. A project with no
  // visual yet is listed too, with an empty cover.
  const projects = (index?.projects ?? [])
    .map(project => {
      const visuals = index ? visualsOf(index, project) : [];
      return { project, visuals, lead: visuals.find(v => v.versions.length) };
    })
    .sort((a, b) => a.project.title.localeCompare(b.project.title));
  const covers = useStable(projects.flatMap(p => (p.lead ? [p.lead] : [])));
  const origins = useOrigins(manifest, covers);
  if (!index) return null;
  // A project is a manifest entry of the section, which carries what the platform's menu and archive need (status,
  // maintainers). Its owner's name and photo come from an entry of their own with the same permanent owner id, since a
  // maintained section's entry names its maintainers but carries no photo.
  const all = allPrototypes(manifest);
  const entries = new Map(all.filter(p => p.contributorKey === 'visuals').map(p => [p.id, p]));
  const people = new Map(
    all.filter(p => p.contributorKey !== 'visuals' && p.ownerContributorId).map(p => [p.ownerContributorId!, p]),
  );
  const q = (search.q ?? '').trim().toLowerCase();
  const items: Item[] = projects
    .filter(
      ({ project, visuals }) =>
        !q ||
        [project.title, project.id, project.line, ...visuals.flatMap(v => [v.name, v.title])].some(f => f.toLowerCase().includes(q)),
    )
    .map(({ project, visuals, lead }) => {
      const entry = entries.get(project.id);
      const person = entry?.ownerContributorId ? people.get(entry.ownerContributorId) : undefined;
      return {
        project,
        lead,
        count: visuals.length,
        entry,
        owner: { name: person?.contributor || entry?.contributor || '', github: person?.contributorGithub, avatar: person?.contributorAvatar },
        archived: entry?.status === 'archived',
      };
    });
  const active = items.filter(i => !i.archived);
  const archived = items.filter(i => i.archived);
  const none = !projects.length;
  const byline = (item: Item, date = true) => (
    <>
      {item.owner.name && <ContributorAvatar name={item.owner.name} github={item.owner.github} avatar={item.owner.avatar} />}
      <span className='truncate'>{item.owner.name.split(' ')[0]}</span>
      {date && item.entry?.created && <span className='shrink-0'>· {formatDate(item.entry.created)}</span>}
    </>
  );
  const card = (item: Item) => (
    <CollectionCard
      link={{ to: projectHref(item.project.id) }}
      icon={Image02Icon}
      title={item.project.title}
      archived={item.archived}
      cover={<Cover visual={item.lead} origin={item.lead && origins[item.lead.id]} />}
      meta={byline(item)}
      menu={item.entry && <ItemMenu proto={item.entry} triggerClassName='bg-background/85 backdrop-blur-[6px]' />}
    />
  );
  const row = (item: Item) => (
    <ItemRow
      key={item.project.id}
      link={{ to: projectHref(item.project.id) }}
      icon={Image02Icon}
      title={item.project.title}
      archived={item.archived}
      meta={`${item.count} ${item.count === 1 ? 'visual' : 'visuals'}`}
      menu={item.entry && <ItemMenu proto={item.entry} inline />}
    />
  );
  return (
    <main className='mx-auto w-full max-w-5xl px-6 pt-12 pb-16'>
      <header className='mb-8'>
        <h1 className='text-2xl font-semibold tracking-tight text-foreground'>Visuals</h1>
        <div className='mt-0.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-3'>
          <p className='min-w-0 truncate text-sm leading-8 text-muted-foreground'>
            Brand and marketing images, like case study cards, social posts, and website art.
          </p>
          <div className='flex flex-wrap items-center gap-2'>
            {!none && <SearchBox value={search.q ?? ''} />}
            {!none && <ViewToggle />}
            <NewProjectButton />
          </div>
        </div>
      </header>
      {none ? (
        // Nothing yet: New project is in the header, as on Prototypes and Systems.
        <Empty className='border border-dashed'>
          <EmptyHeader>
            <EmptyMedia variant='icon'>
              <HugeiconsIcon icon={Image02Icon} />
            </EmptyMedia>
            <EmptyTitle>No visuals yet</EmptyTitle>
            <EmptyDescription>
              {import.meta.env.DEV && me
                ? 'A project holds the visuals for one piece of work, like a case study or a launch. Start one with New project.'
                : 'Projects your team makes will show up here.'}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : !items.length ? (
        <div className='py-16 text-center'>
          <p className='mb-2 text-lg font-semibold text-foreground'>No matches</p>
          <p className='mb-4 text-sm text-muted-foreground'>Try a different search.</p>
          <Link to={'/visuals' as never} className='text-sm text-primary hover:underline'>
            View all visuals
          </Link>
        </div>
      ) : (
        <>
          <Collection items={active} keyOf={i => i.project.id} card={card} row={row} />
          {archived.length > 0 && (
            <section className='mt-10'>
              <ArchivedHeading />
              <Collection items={archived} keyOf={i => i.project.id} card={card} row={row} />
            </section>
          )}
        </>
      )}
    </main>
  );
}

type Item = {
  project: VisualProject;
  lead?: Visual;
  count: number;
  entry?: PrototypeInfo;
  owner: { name: string; github?: string; avatar?: string };
  archived: boolean;
};

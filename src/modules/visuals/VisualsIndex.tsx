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
import { ArchivedHeading, Collection, CollectionCard, ItemMenu, ItemRow, ViewToggle } from '#studio/ui';
import { Byline, Cover, data, visualsOf, projectHref, ownerOf, useOrigins, useStable, visualName } from './shared.tsx';
import { NewProjectButton } from './NewProjectDialog.tsx';
import { isPrototype } from './places.ts';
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

// The search box, as on the Prototypes gallery: one fixed width, so focusing or typing never moves the header; on a
// phone, where the controls take their own line, it fills that line.
function SearchBox({ value }: { value: string }) {
  const set = useSetSearch();
  return (
    <form
      role='search'
      onSubmit={e => e.preventDefault()}
      className='w-56 shrink-0 max-sm:w-auto max-sm:min-w-0 max-sm:flex-1'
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


export function VisualsIndex() {
  const manifest = useManifest();
  const me = useMe();
  const index = data(manifest);
  const search = validateIndexSearch(useSearch({ strict: false }) as Record<string, unknown>);
  // Every project still in this section (a prototype's visuals are listed with Prototypes), with its lead visual (the first in its order that has a version) for its cover. A project with no
  // visual yet is listed too, with an empty cover.
  const projects = (index?.projects ?? [])
    .filter(project => !isPrototype(project.id))
    .map(project => {
      const visuals = index ? visualsOf(index, project) : [];
      return { project, visuals, lead: visuals.find(v => v.versions.length) };
    })
    .sort((a, b) => a.project.title.localeCompare(b.project.title));
  const covers = useStable(projects.flatMap(p => (p.lead ? [p.lead] : [])));
  const origins = useOrigins(manifest, covers);
  if (!index) return null;
  // A project is a manifest entry of the section, which carries what the platform's menu and archive need (status,
  // maintainers), and its owner (ownerOf).
  const all = allPrototypes(manifest);
  const entries = new Map(all.filter(p => p.contributorKey === 'visuals').map(p => [p.id, p]));
  const q = (search.q ?? '').trim().toLowerCase();
  const items: Item[] = projects
    .filter(
      ({ project, visuals }) =>
        !q ||
        [project.title, project.id, project.line, ...visuals.map(visualName)].some(f => f.toLowerCase().includes(q)),
    )
    .map(({ project, visuals, lead }) => {
      const entry = entries.get(project.id);
      return {
        project,
        lead,
        count: visuals.length,
        entry,
        owner: ownerOf(manifest, entry),
        archived: entry?.status === 'archived',
      };
    });
  const active = items.filter(i => !i.archived);
  const archived = items.filter(i => i.archived);
  const none = !projects.length;
  const byline = (item: Item, date = true) => <Byline owner={item.owner} created={date ? item.entry?.created : undefined} />;
  const card = (item: Item) => (
    <CollectionCard
      link={{ to: projectHref(item.project) }}
      icon={Image02Icon}
      title={item.project.title}
      archived={item.archived}
      cover={<Cover visual={item.lead} origin={item.lead && origins[item.lead.id]} />}
      meta={byline(item)}
      menu={item.entry && <ItemMenu proto={item.entry} triggerClassName='border border-foreground/25 bg-background/85 backdrop-blur-[8px]' />}
    />
  );
  const row = (item: Item) => (
    <ItemRow
      key={item.project.id}
      link={{ to: projectHref(item.project) }}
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
          {/* What Visuals makes, and a way into the visual types that define it: information in the line, not another
              control in the row beside it. */}
          <p className='min-w-0 text-sm leading-6 text-muted-foreground sm:truncate sm:leading-8'>
            Case studies, illustrations, covers and films, with{' '}
            <Link
              to={'/visuals/types' as never}
              className='text-foreground underline decoration-foreground/25 underline-offset-[3px] hover:decoration-foreground'
            >
              {index?.types.length ?? 0} visual types
            </Link>
            .
          </p>
          <div className='flex flex-wrap items-center gap-2 max-sm:w-full max-sm:flex-nowrap'>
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

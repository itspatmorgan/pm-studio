// Visual types, at /visuals/types: what someone can ask Visuals for. Each visual type (visualTypes.ts) shows a picked
// visual of it, what you get, a request you could make, the formats it's drawn at, the projects it's in use in, and how
// your agent makes one (its skill), with the design systems that override it. They're grouped by what they're for, most used first. Each has an anchor
// (#<id>), which the index, New visual and a visual's page link to. Edit and New visual type copy a prompt for an agent,
// since a visual type is a skill in the module.
import { Fragment, useState, type ReactNode } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowDown01Icon, ArrowLeft01Icon, Copy01Icon } from '@hugeicons/core-free-icons';
import { Link } from '@tanstack/react-router';
import { useManifest, useMe, type Manifest } from '#studio/data';
import { Button, toast } from '#studio/components';
import { FORMATS, type FormatId } from './lib/formats.ts';
import { canFeature as canChangeStudio } from './feature.ts';
import { Cover, data, overridesOf, projectHref, useOrigins, useStable, versionHref, visualName } from './shared.tsx';
import { GROUPS, type Visual, type VisualProject, type VisualType } from './visuals.ts';

const FOLDER = 'src/modules/visuals/skills/';
const code = (text: string) => <code className='font-mono text-[0.85em]'>{text}</code>;

// The instructions' Markdown, drawn simply: headings, lists, paragraphs, `code` and **bold**. They're plain prose.
function inline(text: string) {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('`') ? (
      <code key={i} className='rounded bg-muted px-1 py-0.5 font-mono text-[0.85em]'>
        {part.slice(1, -1)}
      </code>
    ) : part.startsWith('**') ? (
      <strong key={i} className='font-medium text-foreground'>
        {part.slice(2, -2)}
      </strong>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}
function Instructions({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  let list: string[] = [];
  let paragraph: string[] = [];
  const flush = () => {
    if (paragraph.length) blocks.push(<p key={blocks.length}>{inline(paragraph.join(' '))}</p>);
    if (list.length)
      blocks.push(
        <ul key={blocks.length} className='list-disc space-y-1 pl-5'>
          {list.map((item, i) => (
            <li key={i}>{inline(item)}</li>
          ))}
        </ul>,
      );
    paragraph = [];
    list = [];
  };
  for (const line of text.split('\n')) {
    const heading = /^(#{1,3})\s+(.*)$/.exec(line);
    const item = /^\s*[-*]\s+(.*)$/.exec(line);
    if (heading) {
      flush();
      // Their own title repeats the visual type's name above it.
      if (heading[1] !== '#')
        blocks.push(
          <h3 key={blocks.length} className='pt-2 text-sm font-medium text-foreground'>
            {heading[2]}
          </h3>,
        );
    } else if (item) {
      if (paragraph.length) flush();
      list.push(item[1]!);
    } else if (/^\s{2,}\S/.test(line) && list.length) list[list.length - 1] += ` ${line.trim()}`;
    else if (!line.trim()) flush();
    else {
      if (list.length) flush();
      paragraph.push(line.trim());
    }
  }
  flush();
  return <div className='space-y-2 text-sm leading-6 text-muted-foreground'>{blocks}</div>;
}

const copyPrompt = (prompt: string, title: string) =>
  void navigator.clipboard.writeText(prompt).then(
    () => toast.add({ title: `${title} Its prompt is copied for your agent.` }),
    () => toast.add({ title }),
  );

// A visual type's formats, each drawn at its own shape, so the sizes it sets read at a glance.
function Formats({ ids }: { ids: readonly FormatId[] }) {
  const tallest = Math.max(...ids.map(id => FORMATS[id].height / FORMATS[id].width));
  return (
    <ul className='flex flex-wrap items-end gap-x-5 gap-y-3'>
      {ids.map(id => {
        const { label, width, height } = FORMATS[id];
        const box = 40 / Math.max(1, tallest);
        return (
          <li key={id} className='flex items-end gap-2'>
            <span
              aria-hidden
              className='shrink-0 rounded-[3px] border border-foreground/40 bg-foreground/[0.04]'
              style={{ width: Math.round(box * Math.min(1, width / height)), height: Math.round(box * Math.min(1, height / width)) }}
            />
            <span className='text-xs leading-4'>
              <span className='block text-foreground'>{label}</span>
              <span className='block text-muted-foreground tabular-nums'>
                {width}×{height}
              </span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function TypeSection({
  manifest,
  visualType,
  uses,
  example,
  admin,
}: {
  manifest: Manifest | null | undefined;
  visualType: VisualType;
  uses: { project: VisualProject; count: number }[];
  example?: Visual;
  admin: boolean;
}) {
  const [open, setOpen] = useState(false);
  const overrides = overridesOf(manifest, visualType);
  const total = uses.reduce((sum, u) => sum + u.count, 0);
  const live = (manifest ? data(manifest)?.visuals : undefined)?.filter(v => v.type === visualType.id && v.live).length ?? 0;
  const origins = useOrigins(manifest as Manifest, useStable(example ? [example] : []));
  return (
    <section id={visualType.id} className='scroll-mt-6 py-8 first:pt-4'>
      <div className='grid gap-6 sm:grid-cols-[240px_1fr]'>
        <div className='min-w-0'>
          {example ? (
            <Link to={versionHref(example) as never} className='block rounded-lg bg-muted/40 outline-none focus-visible:ring-2 focus-visible:ring-ring'>
              <Cover visual={example} origin={origins[example.id]} aspect={4 / 3} />
            </Link>
          ) : (
            <div className='flex aspect-[4/3] items-center justify-center rounded-lg border border-dashed text-xs text-muted-foreground'>
              None made yet
            </div>
          )}
          {example && (
            <p className='mt-2 truncate text-xs text-muted-foreground'>
              {visualName(example)}, in {uses.find(u => u.project.id === example.project)?.project.title}
            </p>
          )}
        </div>
        <div className='min-w-0'>
          <div className='flex items-start justify-between gap-4'>
            <div className='min-w-0'>
              <h3 className='text-lg font-semibold tracking-tight text-foreground'>{visualType.label}</h3>
              <p className='mt-1 text-sm leading-6 text-muted-foreground'>{visualType.description.replace(/\s*Use it to .*$/, '')}</p>
            </div>
            {admin && (
              <Button
                variant='outline'
                size='sm'
                className='shrink-0'
                onClick={() =>
                  copyPrompt(
                    `Change the "${visualType.label}" visual type, the skill in ${visualType.file} (its formats, its ask and gives, and how to make one): `,
                    `Its skill is ${visualType.file}.`,
                  )
                }
              >
                Edit
              </Button>
            )}
          </div>
          <dl className='mt-5 grid gap-4 text-sm leading-6'>
            <div>
              <dt className='text-xs font-medium text-muted-foreground'>What you get</dt>
              <dd className='text-foreground'>{visualType.gives}</dd>
            </div>
            <div>
              <dt className='text-xs font-medium text-muted-foreground'>Once picked</dt>
              <dd className='text-foreground'>{visualType.ships}</dd>
            </div>
            <div>
              <dt className='text-xs font-medium text-muted-foreground'>Ask for one</dt>
              <dd className='mt-1 flex items-center gap-2'>
                <q className='min-w-0 flex-1 rounded-md bg-muted/60 px-3 py-2 text-foreground before:content-none after:content-none'>
                  {visualType.ask}
                </q>
                <Button
                  variant='ghost'
                  size='icon-sm'
                  aria-label='Copy a prompt to ask for one'
                  title='Copy a prompt to ask for one'
                  onClick={() =>
                    void navigator.clipboard
                      .writeText(
                        `Make a ${visualType.label.toLowerCase()} in Visuals, following the use-visuals skill and how to make the "${visualType.label}" visual type (${visualType.file}). Read the project's documents first, if it has any. It's for: `,
                      )
                      .then(() => toast.add({ title: 'Prompt copied. Paste it to your agent and say what it’s for.' }))
                  }
                >
                  <HugeiconsIcon icon={Copy01Icon} />
                </Button>
              </dd>
            </div>
            <div>
              <dt className='mb-2 text-xs font-medium text-muted-foreground'>{visualType.formats.length === 1 ? 'Format' : 'Formats'}</dt>
              <dd>
                <Formats ids={visualType.formats} />
              </dd>
            </div>
            <div>
              <dt className='text-xs font-medium text-muted-foreground'>In use</dt>
              <dd className='text-foreground'>
                {total ? (
                  <>
                    {total === 1 ? '1 visual' : `${total} visuals`}
                    {live > 0 && <span className='text-muted-foreground'> ({live} live)</span>}, in{' '}
                    {uses.map((u, i) => (
                      <Fragment key={u.project.id}>
                        {i > 0 && (i === uses.length - 1 ? ' and ' : ', ')}
                        <Link to={projectHref(u.project) as never} className='underline decoration-foreground/25 underline-offset-2 hover:decoration-foreground'>
                          {u.project.title}
                        </Link>
                        <span className='text-muted-foreground tabular-nums'> ({u.count})</span>
                      </Fragment>
                    ))}
                  </>
                ) : (
                  <span className='text-muted-foreground'>Not used yet</span>
                )}
              </dd>
            </div>
            {overrides.map(o => (
              <div key={o.key}>
                <dt className='text-xs font-medium text-muted-foreground'>{o.system}</dt>
                <dd className='min-w-0 truncate text-foreground'>
                  Makes it its own way, with{' '}
                  <Link {...o.link!} className='font-mono text-[11px] text-primary hover:underline'>
                    {o.file}
                  </Link>
                </dd>
              </div>
            ))}
          </dl>
          <button
            type='button'
            aria-expanded={open}
            onClick={() => setOpen(o => !o)}
            className='mt-5 flex items-center gap-1 text-xs font-medium text-foreground outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring'
          >
            <HugeiconsIcon icon={ArrowDown01Icon} size={14} className={open ? '' : '-rotate-90'} />
            {open ? 'Hide how your agent makes it' : 'How your agent makes it'}
          </button>
          {open && (
            <div className='mt-3 rounded-lg bg-muted/50 px-4 py-3'>
              <Instructions text={visualType.text} />
              <p className='mt-3 font-mono text-[11px] text-muted-foreground'>{visualType.file}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function VisualTypesPage() {
  const manifest = useManifest();
  const me = useMe();
  const index = data(manifest);
  const admin = canChangeStudio(me);
  // Each visual type with where it's in use (projects, most visuals first) and an example: a picked visual of it, from
  // the project that uses it most. The most used come first, so the list reads as what this studio really makes.
  const projects = index?.projects ?? [];
  const types = (index?.types ?? [])
    .map(visualType => {
      const visuals = index?.visuals.filter(v => v.type === visualType.id) ?? [];
      const uses = projects
        .map(project => ({ project, count: visuals.filter(v => v.project === project.id).length }))
        .filter(u => u.count)
        .sort((a, b) => b.count - a.count);
      const picked = visuals.filter(v => v.selected);
      const example = uses.map(u => picked.find(v => v.project === u.project.id)).find(Boolean) ?? visuals[0];
      return { visualType, uses, example, total: visuals.length };
    })
    .sort((a, b) => b.total - a.total);
  const groups = GROUPS.map(group => ({ group, types: types.filter(t => t.visualType.group === group) })).filter(g => g.types.length);
  return (
    <main className='mx-auto w-full max-w-4xl px-6 pt-12 pb-16'>
      <Link to={'/visuals' as never} className='mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground'>
        <HugeiconsIcon icon={ArrowLeft01Icon} size={14} />
        Visuals
      </Link>
      <header className='flex items-start justify-between gap-4 max-sm:flex-col'>
        <div className='min-w-0'>
          <h1 className='text-2xl font-semibold tracking-tight text-foreground'>Visual types</h1>
          <p className='mt-1 text-sm leading-6 text-muted-foreground'>
            The kinds of visual this studio makes often, each with its sizes and a recipe your agent follows, so you can ask in a
            sentence and know what comes back. Anything else needs no type. When you find you keep making the same thing, add it here.
          </p>
        </div>
        {admin && (
          <Button
            size='sm'
            variant='outline'
            className='mt-1 shrink-0'
            onClick={() =>
              copyPrompt(
                `Add a visual type: a skill in ${FOLDER}<type>/SKILL.md with a label, a short word, a group, formats, an ask, what it gives and where its pick ships in its metadata, like the visual types already there (src/modules/visuals/visualTypes.ts). It's for: `,
                `Visual types are skills in ${FOLDER}.`,
              )
            }
          >
            New visual type
          </Button>
        )}
      </header>
      <nav aria-label='Visual types' className='mt-6 grid gap-2 border-b border-border pb-6'>
        {groups.map(({ group, types }) => (
          <div key={group} className='flex items-baseline gap-2 max-sm:flex-col'>
            <span className='w-16 shrink-0 text-xs text-muted-foreground'>{group}</span>
            <div className='flex flex-wrap gap-1.5'>
              {types.map(({ visualType, total }) => (
                <a
                  key={visualType.id}
                  href={`#${visualType.id}`}
                  className='inline-flex h-7 items-center gap-1.5 rounded-md border border-border px-2.5 text-xs text-foreground hover:bg-muted'
                >
                  {visualType.label}
                  <span className='text-muted-foreground tabular-nums'>{total}</span>
                </a>
              ))}
            </div>
          </div>
        ))}
      </nav>
      {groups.map(({ group, types }) => (
        <section key={group} aria-labelledby={`group-${group.toLowerCase()}`} className='border-b border-border pt-8 last-of-type:border-b-0'>
          <h2 id={`group-${group.toLowerCase()}`} className='text-sm font-medium text-muted-foreground'>
            {group}
          </h2>
          <div className='divide-y divide-border'>
            {types.map(({ visualType, uses, example }) => (
              <TypeSection key={visualType.id} manifest={manifest} visualType={visualType} uses={uses} example={example} admin={admin} />
            ))}
          </div>
        </section>
      ))}
      <section className='mt-8 rounded-lg border border-border px-5 py-4 text-sm leading-6 text-muted-foreground'>
        <h2 className='mb-1 text-sm font-medium text-foreground'>Changing them</h2>
        <p>
          Each visual type is a skill in {code(FOLDER)}. Its metadata sets its name, its group, its formats, the example request, what it gives
          and where its pick goes; the skill’s text is how your agent makes one. Edit a skill to change a visual type, or add one to make a new
          visual type. To give one design system its own way of making a visual type, add a skill with the same name to that
          system’s {code('skills/')}; projects that use the system follow it instead.
        </p>
      </section>
    </main>
  );
}

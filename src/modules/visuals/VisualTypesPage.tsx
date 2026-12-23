// Visual types, at /visuals/types: the kinds of visual this studio makes often, grouped by what they're for. Each shows only
// what someone needs to choose one and ask for it, and the skill that makes it, which is what a visual type is
// (visualTypes.ts), opened in place. Each has an anchor (#<id>), which New visual and a visual's
// page link to. Edit skill and New visual type copy a prompt for an agent.
import { Fragment, useState, type ReactNode } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowDown01Icon, ArrowLeft01Icon, Copy01Icon } from '@hugeicons/core-free-icons';
import { Link } from '@tanstack/react-router';
import { allPrototypes, useManifest, useMe, type Manifest } from '#studio/data';
import { Button, toast } from '#studio/components';
import { FORMATS } from './lib/formats.ts';
import { canFeature as canChangeStudio } from './feature.ts';
import { Cover, data, overridesOf, useOrigins, useStable, versionHref, visualName } from './shared.tsx';
import { GROUPS, type Visual, type VisualType } from './visuals.ts';

const FOLDER = 'src/modules/visuals/skills/';

// The instructions' Markdown, drawn simply: headings, lists, paragraphs, `code` and **bold**, a link as its words.
function inline(text: string) {
  return text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((part, i) =>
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
  let list: { text: string; nested: boolean }[] = [];
  let paragraph: string[] = [];
  const flush = () => {
    if (paragraph.length) blocks.push(<p key={blocks.length}>{inline(paragraph.join(' '))}</p>);
    if (list.length)
      blocks.push(
        <ul key={blocks.length} className='list-disc space-y-1 pl-5'>
          {list.map((item, i) => (
            <li key={i} className={item.nested ? 'ml-5' : undefined}>
              {inline(item.text)}
            </li>
          ))}
        </ul>,
      );
    paragraph = [];
    list = [];
  };
  for (const line of text.split('\n')) {
    const heading = /^(#{1,3})\s+(.*)$/.exec(line);
    const item = /^(\s*)[-*]\s+(.*)$/.exec(line);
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
      list.push({ text: item[2]!, nested: item[1] !== '' });
    } else if (/^\s{2,}\S/.test(line) && list.length) list[list.length - 1]!.text += ` ${line.trim()}`;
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

// One type, at a glance: a picture of one, what it is, its sizes, the prompt that asks for one, and its skill, opened in place.
function TypeSection({ manifest, visualType, example, admin }: { manifest: Manifest | null | undefined; visualType: VisualType; example?: Visual; admin: boolean }) {
  const [open, setOpen] = useState(false);
  const overrides = overridesOf(manifest, visualType);
  const origins = useOrigins(manifest as Manifest, useStable(example ? [example] : []));
  const skill = `${visualType.id}-skill`;
  return (
    <section id={visualType.id} className='grid scroll-mt-6 gap-x-8 gap-y-4 py-6 sm:grid-cols-[240px_1fr]'>
      {example ? (
        <Link
          to={versionHref(example) as never}
          aria-label={`Open ${visualName(example)}`}
          className='block self-start overflow-hidden rounded-lg bg-muted/40 outline-none focus-visible:ring-2 focus-visible:ring-ring'
        >
          <Cover visual={example} origin={origins[example.id]} />
        </Link>
      ) : (
        <div className='flex aspect-[16/10] items-center justify-center self-start rounded-lg border border-dashed text-xs text-muted-foreground'>None made yet</div>
      )}
      <div className='min-w-0'>
        <h3 className='text-base font-semibold tracking-tight text-foreground'>{visualType.label}</h3>
        <p className='mt-1 text-sm leading-6 text-foreground'>{visualType.description.replace(/\s*Use it to .*$/, '')}</p>
        <ul className='mt-1 flex flex-wrap gap-x-4 text-sm leading-6 text-muted-foreground tabular-nums'>
          {visualType.formats.map(id => (
            <li key={id}>
              {FORMATS[id].label} {FORMATS[id].width}×{FORMATS[id].height}
            </li>
          ))}
        </ul>
        <div className='mt-3 flex items-center gap-1'>
          <Button
            variant='outline'
            size='sm'
            onClick={() =>
              void navigator.clipboard
                .writeText(
                  `Make a visual in Visuals, following the use-visuals skill and the ${visualType.id} skill (${visualType.file}). Read the project's documents first, if it has any. It's for: `,
                )
                .then(() => toast.add({ title: 'Prompt copied. Paste it to your agent and say what it’s for.' }))
            }
          >
            <HugeiconsIcon icon={Copy01Icon} data-icon='inline-start' />
            Copy prompt
          </Button>
          <Button variant='ghost' size='sm' aria-expanded={open} aria-controls={skill} onClick={() => setOpen(o => !o)}>
            {open ? 'Hide skill' : 'View skill'}
            <HugeiconsIcon icon={ArrowDown01Icon} data-icon='inline-end' className={open ? 'rotate-180' : ''} />
          </Button>
        </div>
        {open && (
          <div id={skill} className='mt-4 rounded-lg border border-border'>
            <div className='flex min-h-11 items-center justify-between gap-3 border-b border-border py-1.5 pr-2 pl-4'>
              <span className='min-w-0 truncate font-mono text-xs text-muted-foreground'>{visualType.file}</span>
              {admin && (
                <Button
                  variant='ghost'
                  size='sm'
                  onClick={() => copyPrompt(`Change the ${visualType.id} skill (${visualType.file}), which makes the "${visualType.label}" visual type: `, `The skill is ${visualType.file}.`)}
                >
                  Edit skill
                </Button>
              )}
            </div>
            <div className='px-4 py-3'>
              <Instructions text={visualType.text} />
            </div>
            {overrides.map(o => (
              <p key={o.key} className='border-t border-border px-4 py-3 text-sm leading-6 text-muted-foreground'>
                {o.system} has its own skill for this:{' '}
                <Link {...o.link!} className='text-foreground underline underline-offset-2'>
                  {o.file}
                </Link>
              </p>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export function VisualTypesPage() {
  const manifest = useManifest();
  const me = useMe();
  const index = data(manifest);
  const admin = canChangeStudio(me);
  // Each visual type with a picked visual of it, from the project that uses it most: never an archived one, whose files a
  // published studio doesn't have. The most used come first within a group, so the page reads as what this studio makes.
  const archived = new Set(allPrototypes(manifest).filter(p => p.contributorKey === 'visuals' && p.status === 'archived').map(p => p.id));
  const types = (index?.types ?? [])
    .map(visualType => {
      const visuals = index?.visuals.filter(v => v.type === visualType.id && !archived.has(v.project)) ?? [];
      const count = (project: string) => visuals.filter(v => v.project === project).length;
      const example = [...visuals].sort((a, b) => Number(Boolean(b.selected)) - Number(Boolean(a.selected)) || count(b.project) - count(a.project))[0];
      return { visualType, example, total: visuals.length };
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
          <p className='mt-1 text-sm leading-6 text-muted-foreground'>The kinds of visual made often here. Each is a skill your agent follows to make one. Anything else needs no type.</p>
        </div>
        {admin && (
          <Button
            size='sm'
            variant='outline'
            className='mt-1 shrink-0'
            onClick={() =>
              copyPrompt(
                `Add a visual type: a skill in ${FOLDER}<type>/SKILL.md with a label, a short word, a group, formats, what it gives and where its pick ships in its metadata, like the visual types already there (src/modules/visuals/visualTypes.ts). It's for: `,
                `Visual types are skills in ${FOLDER}.`,
              )
            }
          >
            New visual type
          </Button>
        )}
      </header>
      {groups.map(({ group, types }) => (
        <section key={group} aria-labelledby={`group-${group.toLowerCase()}`} className='mt-10'>
          <h2 id={`group-${group.toLowerCase()}`} className='border-b border-border pb-2 text-sm font-medium text-muted-foreground'>
            {group}
          </h2>
          <div className='divide-y divide-border'>
            {types.map(({ visualType, example }) => (
              <TypeSection key={visualType.id} manifest={manifest} visualType={visualType} example={example} admin={admin} />
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}

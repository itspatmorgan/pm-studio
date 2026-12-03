// Visual types, at /visuals/types: every visual type Visuals makes (visualTypes.ts), the formats it's drawn at, and how
// to make it, the skill an agent follows. It says where each skill is, which design systems override it (a system skill
// of the same name), and how to change them: Edit and New visual type copy a prompt for an agent, since a visual type
// is a skill in the module.
import { Fragment, useState, type ReactNode } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowDown01Icon, ArrowLeft01Icon } from '@hugeicons/core-free-icons';
import { Link } from '@tanstack/react-router';
import { useManifest, useMe, type Manifest } from '#studio/data';
import { Button, toast } from '#studio/components';
import { FORMATS } from './lib/formats.ts';
import { canFeature as canChangeStudio } from './feature.ts';
import { data, overridesOf } from './shared.tsx';
import type { VisualType } from './visuals.ts';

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

function TypeRow({ manifest, visualType, uses, admin }: { manifest: Manifest | null | undefined; visualType: VisualType; uses: number; admin: boolean }) {
  const [open, setOpen] = useState(false);
  const overrides = overridesOf(manifest, visualType);
  return (
    <li className='py-5'>
      <div className='flex items-start justify-between gap-4'>
        <div className='min-w-0'>
          <h2 className='text-base font-medium text-foreground'>{visualType.label}</h2>
          <p className='mt-0.5 text-sm text-muted-foreground'>{visualType.description}</p>
        </div>
        {admin && (
          <Button
            variant='outline'
            size='sm'
            className='shrink-0'
            onClick={() =>
              copyPrompt(
                `Change how to make the "${visualType.label}" visual type, the skill in ${visualType.file}: `,
                `Its skill is ${visualType.file}.`,
              )
            }
          >
            Edit
          </Button>
        )}
      </div>
      <dl className='mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-xs'>
        <dt className='text-muted-foreground'>Formats</dt>
        <dd className='text-foreground tabular-nums'>
          {visualType.formats.map(id => `${FORMATS[id].label} ${FORMATS[id].width}×${FORMATS[id].height}`).join(' · ')}
        </dd>
        <dt className='text-muted-foreground'>In use</dt>
        <dd className='text-foreground'>{uses === 1 ? '1 visual' : `${uses} visuals`}</dd>
        <dt className='text-muted-foreground'>How to make it</dt>
        <dd className='min-w-0 truncate font-mono text-[11px] text-muted-foreground'>{visualType.file}</dd>
        {overrides.map(o => (
          <Fragment key={o.key}>
            <dt className='text-muted-foreground'>{o.system}</dt>
            <dd className='min-w-0 truncate text-foreground'>
              Overrides it for its projects with{' '}
              <Link {...o.link!} className='font-mono text-[11px] text-primary hover:underline'>
                {o.file}
              </Link>
            </dd>
          </Fragment>
        ))}
      </dl>
      <button
        type='button'
        aria-expanded={open}
        onClick={() => setOpen(o => !o)}
        className='mt-3 flex items-center gap-1 text-xs font-medium text-foreground outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring'
      >
        <HugeiconsIcon icon={ArrowDown01Icon} size={14} className={open ? '' : '-rotate-90'} />
        {open ? 'Hide how to make it' : 'Read how to make it'}
      </button>
      {open && (
        <div className='mt-3 rounded-lg bg-muted/50 px-4 py-3'>
          <Instructions text={visualType.text} />
        </div>
      )}
    </li>
  );
}

export function VisualTypesPage() {
  const manifest = useManifest();
  const me = useMe();
  const index = data(manifest);
  const admin = canChangeStudio(me);
  const visualTypes = index?.types ?? [];
  const uses = (id: string) => index?.visuals.filter(v => v.type === id).length ?? 0;
  return (
    <main className='mx-auto w-full max-w-3xl px-6 pt-12 pb-16'>
      <Link to={'/visuals' as never} className='mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground'>
        <HugeiconsIcon icon={ArrowLeft01Icon} size={14} />
        Visuals
      </Link>
      <header className='mb-2 flex items-start justify-between gap-4'>
        <div className='min-w-0'>
          <h1 className='text-2xl font-semibold tracking-tight text-foreground'>Visual types</h1>
          <p className='mt-1 text-sm leading-6 text-muted-foreground'>
            A visual type sets the formats a visual is drawn at, and says how to make it: what it’s for, how to compose it, and how
            to check it. That’s a skill your agent follows whenever it makes one.
          </p>
        </div>
        {admin && (
          <Button
            size='sm'
            className='mt-1 shrink-0'
            onClick={() =>
              copyPrompt(
                `Add a visual type: a skill in ${FOLDER}<type>/SKILL.md with a label, a short word and formats in its metadata, like the visual types already there (src/modules/visuals/visualTypes.ts). It's for: `,
                `Visual types are skills in ${FOLDER}.`,
              )
            }
          >
            New visual type
          </Button>
        )}
      </header>
      <ul className='divide-y divide-border'>
        {visualTypes.map(visualType => (
          <TypeRow key={visualType.id} manifest={manifest} visualType={visualType} uses={uses(visualType.id)} admin={admin} />
        ))}
      </ul>
      <section className='mt-8 rounded-lg border border-border px-5 py-4 text-sm leading-6 text-muted-foreground'>
        <h2 className='mb-1 text-sm font-medium text-foreground'>Changing them</h2>
        <p>
          Each visual type is a skill in {code(FOLDER)}, with its label and formats in the skill’s metadata. Edit a skill to change
          a visual type, or add one to make a new visual type. To give one design system its own way of making a visual type, add a
          skill with the same name to that system’s {code('skills/')}; projects that use the system follow it instead.
        </p>
      </section>
    </main>
  );
}

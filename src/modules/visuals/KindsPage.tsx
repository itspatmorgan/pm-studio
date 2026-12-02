// Kinds of visual, at /visuals/kinds: every kind Visuals makes (families.ts), the formats it's drawn at, and its skill,
// what an agent follows to make one. It says where each skill is, which design systems override it (a system skill of
// the same name), and how to change them: Edit and New kind copy a prompt for an agent, since a kind is a skill in the
// module.
import { Fragment, useState, type ReactNode } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowDown01Icon, ArrowLeft01Icon } from '@hugeicons/core-free-icons';
import { Link } from '@tanstack/react-router';
import { useManifest, useMe, type Manifest } from '#studio/data';
import { Button, toast } from '#studio/components';
import { FORMATS } from './lib/formats.ts';
import { canFeature as canChangeStudio } from './feature.ts';
import { data, overridesOf } from './shared.tsx';
import type { Family } from './visuals.ts';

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
      // Their own title repeats the kind's name above it.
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

function KindRow({ manifest, family, uses, admin }: { manifest: Manifest | null | undefined; family: Family; uses: number; admin: boolean }) {
  const [open, setOpen] = useState(false);
  const overrides = overridesOf(manifest, family);
  return (
    <li className='py-5'>
      <div className='flex items-start justify-between gap-4'>
        <div className='min-w-0'>
          <h2 className='text-base font-medium text-foreground'>{family.label}</h2>
          <p className='mt-0.5 text-sm text-muted-foreground'>{family.description}</p>
        </div>
        {admin && (
          <Button
            variant='outline'
            size='sm'
            className='shrink-0'
            onClick={() =>
              copyPrompt(
                `Change the "${family.label}" kind of visual, the skill in ${family.file}: `,
                `Its skill is ${family.file}.`,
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
          {family.formats.map(id => `${FORMATS[id].label} ${FORMATS[id].width}×${FORMATS[id].height}`).join(' · ')}
        </dd>
        <dt className='text-muted-foreground'>In use</dt>
        <dd className='text-foreground'>{uses === 1 ? '1 visual' : `${uses} visuals`}</dd>
        <dt className='text-muted-foreground'>Skill</dt>
        <dd className='min-w-0 truncate font-mono text-[11px] text-muted-foreground'>{family.file}</dd>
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
        {open ? 'Hide the skill' : 'Read the skill'}
      </button>
      {open && (
        <div className='mt-3 rounded-lg bg-muted/50 px-4 py-3'>
          <Instructions text={family.text} />
        </div>
      )}
    </li>
  );
}

export function KindsPage() {
  const manifest = useManifest();
  const me = useMe();
  const index = data(manifest);
  const admin = canChangeStudio(me);
  const families = index?.families ?? [];
  const uses = (id: string) => index?.visuals.filter(v => v.family === id).length ?? 0;
  return (
    <main className='mx-auto w-full max-w-3xl px-6 pt-12 pb-16'>
      <Link to={'/visuals' as never} className='mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground'>
        <HugeiconsIcon icon={ArrowLeft01Icon} size={14} />
        Visuals
      </Link>
      <header className='mb-2 flex items-start justify-between gap-4'>
        <div className='min-w-0'>
          <h1 className='text-2xl font-semibold tracking-tight text-foreground'>Kinds of visual</h1>
          <p className='mt-1 text-sm leading-6 text-muted-foreground'>
            Each kind sets the formats a visual is drawn at and is a skill: what it’s for, how to compose it, and how to check it.
            Your agent uses it whenever it makes one.
          </p>
        </div>
        {admin && (
          <Button
            size='sm'
            className='mt-1 shrink-0'
            onClick={() =>
              copyPrompt(
                `Add a kind of visual: a skill in ${FOLDER}<kind>/SKILL.md with a label, a short word and formats in its metadata, like the kinds already there (src/modules/visuals/families.ts). It's for: `,
                `Kinds are skills in ${FOLDER}.`,
              )
            }
          >
            New kind
          </Button>
        )}
      </header>
      <ul className='divide-y divide-border'>
        {families.map(family => (
          <KindRow key={family.id} manifest={manifest} family={family} uses={uses(family.id)} admin={admin} />
        ))}
      </ul>
      <section className='mt-8 rounded-lg border border-border px-5 py-4 text-sm leading-6 text-muted-foreground'>
        <h2 className='mb-1 text-sm font-medium text-foreground'>Changing them</h2>
        <p>
          Each kind is a skill in {code(FOLDER)}, with its label and formats in the skill’s metadata. Edit a skill to change a kind,
          or add one to make a new kind. To give one design system its own way of making a kind, add a skill with the same name to
          that system’s {code('skills/')}; projects that use the system follow it instead.
        </p>
      </section>
    </main>
  );
}

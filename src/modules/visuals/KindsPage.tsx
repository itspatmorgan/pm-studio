// Kinds of visual, at /visuals/kinds: every family this studio has, where it comes from, the formats it's drawn at, and
// its recipe, the instructions an agent follows to make one. Visuals ships a set (families/ in the module); a studio
// edits or adds to them in src/visuals/families/ (families.ts). This page says which is which and how to change them:
// an Admin's Edit copies a built-in family's file into the studio's folder (server.ts, family) and copies a prompt for
// their agent; New kind starts the studio's own.
import { Fragment, useState, type ReactNode } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowDown01Icon, ArrowLeft01Icon } from '@hugeicons/core-free-icons';
import { Link } from '@tanstack/react-router';
import { callModule, useManifest, useMe } from '#studio/data';
import {
  Badge,
  Button,
  Checkbox,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  toast,
} from '#studio/components';
import { FORMATS, type FormatId } from './lib/formats.ts';
import { canFeature as canChangeStudio } from './feature.ts';
import { data } from './shared.tsx';
import type { Family, FamilySource } from './visuals.ts';

const SOURCE: Record<FamilySource, { label: string; note: string }> = {
  'built-in': { label: 'Built in', note: 'As Visuals ships it.' },
  edited: { label: 'Edited', note: 'This studio’s version of a built-in kind.' },
  added: { label: 'Added', note: 'This studio’s own kind.' },
};

// The recipe's Markdown, drawn simply: headings, lists, paragraphs, `code` and **bold**. Recipes are plain prose.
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
function Recipe({ text }: { text: string }) {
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
      // The recipe's own title repeats the kind's name above it.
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

function KindRow({ family, uses, admin }: { family: Family; uses: number; admin: boolean }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  async function edit() {
    setBusy(true);
    try {
      let file = family.recipe;
      if (family.source === 'built-in') {
        const answer = await callModule<{ file?: string; error?: string }>('visuals', 'family', { op: 'edit', id: family.id });
        if (!answer.file) throw new Error(answer.error ?? 'Couldn’t copy it.');
        file = answer.file;
      }
      copyPrompt(
        `Change the "${family.label}" kind of visual in ${file}, following the use-visuals skill: `,
        family.source === 'built-in' ? `Copied to ${file}.` : `${file} is this studio’s.`,
      );
    } catch (error) {
      toast.add({ title: (error as Error).message, type: 'error' });
    } finally {
      setBusy(false);
    }
  }
  return (
    <li className='py-5'>
      <div className='flex items-start justify-between gap-4'>
        <div className='min-w-0'>
          <div className='flex items-center gap-2'>
            <h2 className='text-base font-medium text-foreground'>{family.label}</h2>
            <Badge variant={family.source === 'built-in' ? 'outline' : 'secondary'} title={SOURCE[family.source].note}>
              {SOURCE[family.source].label}
            </Badge>
          </div>
          <p className='mt-0.5 text-sm text-muted-foreground'>{family.description}</p>
        </div>
        {admin && (
          <Button variant='outline' size='sm' className='shrink-0' disabled={busy} onClick={() => void edit()}>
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
        <dt className='text-muted-foreground'>Recipe</dt>
        <dd className='truncate font-mono text-[11px] text-muted-foreground'>
          {family.recipe}
          {family.builtIn && family.builtIn !== family.recipe && <span className='font-sans'> · edits {family.builtIn}</span>}
        </dd>
      </dl>
      <button
        type='button'
        aria-expanded={open}
        onClick={() => setOpen(o => !o)}
        className='mt-3 flex items-center gap-1 text-xs font-medium text-foreground outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring'
      >
        <HugeiconsIcon icon={ArrowDown01Icon} size={14} className={open ? '' : '-rotate-90'} />
        {open ? 'Hide the recipe' : 'Read the recipe'}
      </button>
      {open && (
        <div className='mt-3 rounded-lg bg-muted/50 px-4 py-3'>
          {family.text ? <Recipe text={family.text} /> : <p className='text-sm text-muted-foreground'>No recipe yet.</p>}
        </div>
      )}
    </li>
  );
}

function NewKindDialog({ open, onOpenChange }: { open: boolean; onOpenChange(open: boolean): void }) {
  const [formats, setFormats] = useState<FormatId[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  async function add(form: FormData) {
    setSaving(true);
    setError(null);
    const label = String(form.get('label') ?? '');
    try {
      const answer = await callModule<{ file?: string; error?: string }>('visuals', 'family', {
        op: 'add',
        label,
        short: String(form.get('short') ?? ''),
        formats,
      });
      if (!answer.file) throw new Error(answer.error ?? 'Couldn’t add it.');
      copyPrompt(
        `Write the recipe for the "${label}" kind of visual in ${answer.file}, following the use-visuals skill and the built-in recipes in src/modules/visuals/families/. It's for: `,
        `Added ${answer.file}.`,
      );
      onOpenChange(false);
      setFormats([]);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form key={String(open)} action={add} className='grid gap-4'>
          <DialogHeader>
            <DialogTitle>New kind of visual</DialogTitle>
            <DialogDescription>
              A kind this studio makes that Visuals doesn’t ship, with the formats it’s drawn at. It starts with an empty recipe for
              your agent to write.
            </DialogDescription>
          </DialogHeader>
          <div className='grid grid-cols-[2fr_1fr] gap-3'>
            <label className='grid gap-1.5 text-sm font-medium'>
              Name
              <Input name='label' required maxLength={40} autoFocus placeholder='Launch graphic' />
            </label>
            <label className='grid gap-1.5 text-sm font-medium'>
              Short word
              <Input name='short' required maxLength={16} placeholder='Launch' />
            </label>
          </div>
          <fieldset className='grid gap-2'>
            <legend className='mb-1.5 text-sm font-medium'>Formats</legend>
            <div className='grid grid-cols-2 gap-x-4 gap-y-2'>
              {(Object.keys(FORMATS) as FormatId[]).map(id => (
                <label key={id} className='flex items-center gap-2 text-sm'>
                  <Checkbox
                    checked={formats.includes(id)}
                    onCheckedChange={checked => setFormats(f => (checked ? [...f, id] : f.filter(x => x !== id)))}
                  />
                  <span className='min-w-0 truncate'>
                    {FORMATS[id].label} <span className='text-muted-foreground tabular-nums'>{FORMATS[id].width}×{FORMATS[id].height}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          {error && (
            <p role='alert' className='text-sm text-destructive'>
              {error}
            </p>
          )}
          <DialogFooter>
            <Button type='button' variant='outline' onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type='submit' disabled={saving || !formats.length}>
              {saving ? 'Adding' : 'Add kind'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function KindsPage() {
  const manifest = useManifest();
  const me = useMe();
  const index = data(manifest);
  const admin = canChangeStudio(me);
  const [adding, setAdding] = useState(false);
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
            Each kind sets the formats a visual is drawn at and carries its recipe: what it’s for, how to compose it, and how to check
            it. Your agent follows the recipe whenever it makes one. Visuals comes with the built-in kinds; this studio can edit
            them or add its own.
          </p>
        </div>
        {admin && (
          <Button size='sm' className='mt-1 shrink-0' onClick={() => setAdding(true)}>
            New kind
          </Button>
        )}
      </header>
      <ul className='divide-y divide-border'>
        {families.map(family => (
          <KindRow key={family.id} family={family} uses={uses(family.id)} admin={admin} />
        ))}
      </ul>
      <section className='mt-8 rounded-lg border border-border px-5 py-4 text-sm leading-6 text-muted-foreground'>
        <h2 className='mb-1 text-sm font-medium text-foreground'>Changing them</h2>
        <p>
          The built-in kinds are in <code className='font-mono text-[0.85em]'>src/modules/visuals/families/</code> and stay as Visuals ships
          them. This studio’s changes live in <code className='font-mono text-[0.85em]'>src/visuals/families/</code>, one file each, and
          only Admins change them: a file named like a built-in kind replaces it, <code className='font-mono text-[0.85em]'>off: true</code>{' '}
          turns it off, any other name adds a kind, and deleting the file goes back to the built-in.
          {admin && ' Edit copies a built-in kind there for you; New kind starts one.'}
        </p>
      </section>
      {admin && <NewKindDialog open={adding} onOpenChange={setAdding} />}
    </main>
  );
}

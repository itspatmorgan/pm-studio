// New visual, from the "+" beside a project's Visuals heading (the file tree's CreationDialog, nav.tsx). It asks for what a
// visual declares (a short name, a sentence on what it says, its family, and a format that family uses), adds it through
// the module's route (server.ts, create-visual), and opens its v01 once the manifest has it. v01 is an empty frame for an
// agent to draw, so creating it also copies the prompt that asks for it.
import { useEffect, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { callModule, useManifest, type Manifest, type Prototype } from '#studio/data';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  toast,
} from '#studio/components';
import { FAMILIES } from './families.ts';
import { FORMATS } from './lib/formats.ts';
import { data, versionHref } from './shared.tsx';

export function NewVisualDialog({
  proto,
  open,
  onOpenChange,
  onCreated,
}: {
  proto: Prototype;
  open: boolean;
  onOpenChange(open: boolean): void;
  onCreated(receipt: { manifest: Manifest; path?: string }): void;
}) {
  const manifest = useManifest();
  const navigate = useNavigate();
  const [family, setFamily] = useState(FAMILIES[0]!.id);
  const formats = FAMILIES.find(f => f.id === family)!.formats;
  const [format, setFormat] = useState<string>(formats[0]!);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [created, setCreated] = useState<string | null>(null);
  // The format follows the family: a family uses only its own formats.
  useEffect(() => {
    if (!formats.includes(format as never)) setFormat(formats[0]!);
  }, [formats, format]);
  // Open v01 once the manifest, rebuilt as its files appear, lists the visual with its version.
  useEffect(() => {
    const visual = created && data(manifest)?.visuals.find(v => v.studioId === created);
    if (visual && visual.versions.length) {
      setCreated(null);
      setSaving(false);
      onCreated({ manifest });
      void navigate({ to: versionHref(visual) as never });
    }
  }, [created, manifest, navigate, onCreated]);
  const project = data(manifest)?.projects.find(p => p.id === proto.id);

  async function create(form: FormData) {
    setSaving(true);
    setError(null);
    const name = String(form.get('name') ?? '');
    const title = String(form.get('title') ?? '');
    try {
      const result = (await callModule('visuals', 'create-visual', { project: proto.id, name, title, family, format })) as {
        visual?: string;
        studioId?: string;
        error?: string;
      };
      if (!result?.visual || !result.studioId) throw new Error(result?.error ?? 'Couldn’t add this visual.');
      const prompt = `Draw v01 of the visual "${name}" (${title || name}) in the Visuals project "${project?.title ?? proto.id}" (src/visuals/${result.visual}/v01.tsx), following the use-visuals skill. Read the project's context first: src/visuals/${proto.id}/context.md. It should show: `;
      await navigator.clipboard.writeText(prompt).then(
        () => toast.add({ title: 'Visual added. Its prompt is copied for your agent.' }),
        () => toast.add({ title: 'Visual added' }),
      );
      setCreated(result.studioId);
    } catch (e) {
      setError((e as Error).message);
      setSaving(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={o => {
        setError(null);
        onOpenChange(o);
      }}
    >
      <DialogContent>
        <form key={String(open)} action={create} className='grid gap-4'>
          <DialogHeader>
            <DialogTitle>New visual</DialogTitle>
            <DialogDescription>One image at one format, made better version by version. It starts as an empty v01 for your agent to draw.</DialogDescription>
          </DialogHeader>
          <label className='grid gap-1.5 text-sm font-medium'>
            Name
            <Input name='name' required maxLength={24} autoFocus placeholder='Missed threats' />
            <span className='text-xs font-normal text-muted-foreground'>A few words to remember it by, shown in the navigation.</span>
          </label>
          <label className='grid gap-1.5 text-sm font-medium'>
            What it says
            <Input name='title' maxLength={160} placeholder='Each missed threat needed a new rule' />
          </label>
          <div className='grid grid-cols-2 gap-3'>
            <div className='grid gap-1.5'>
              <label id='visual-family-label' className='text-sm font-medium'>
                Kind
              </label>
              <Select
                items={FAMILIES.map(f => ({ value: f.id, label: f.label }))}
                value={family}
                onValueChange={value => {
                  if (value) setFamily(value);
                }}
              >
                <SelectTrigger aria-labelledby='visual-family-label' className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FAMILIES.map(f => (
                    <SelectItem key={f.id} value={f.id}>
                      {f.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className='grid gap-1.5'>
              <label id='visual-format-label' className='text-sm font-medium'>
                Format
              </label>
              <Select
                items={formats.map(id => ({ value: id, label: `${FORMATS[id].label} · ${FORMATS[id].width}×${FORMATS[id].height}` }))}
                value={format}
                onValueChange={value => {
                  if (value) setFormat(value);
                }}
              >
                <SelectTrigger aria-labelledby='visual-format-label' className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {formats.map(id => (
                    <SelectItem key={id} value={id}>
                      {FORMATS[id].label} · {FORMATS[id].width}×{FORMATS[id].height}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <p className='-mt-2 text-xs text-muted-foreground'>{FAMILIES.find(f => f.id === family)!.description}</p>
          {error && (
            <p role='alert' className='text-sm text-destructive'>
              {error}
            </p>
          )}
          <DialogFooter>
            <Button type='button' variant='outline' onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type='submit' disabled={saving}>
              {saving ? 'Adding' : 'Add visual'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

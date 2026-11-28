// New project, on the Visuals index: the same button and dialog as New prototype and New system, for this section's
// items. It asks for what a project declares (a name, a line, a system), starts it through the module's own route
// (server.ts, create), and opens it once the studio's manifest has it. Dev only, for a contributor set up on this machine.
import { useEffect, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { HugeiconsIcon } from '@hugeicons/react';
import { Add01Icon } from '@hugeicons/core-free-icons';
import { allPrototypes, callModule, useManifest, useMe } from '#studio/data';
import { defaultSystemKey, getSystem, getSystems } from '#studio/systems';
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
} from '#studio/components';
import { data, projectHref } from './shared.tsx';

const SYSTEMS = getSystems({ role: 'prototype', status: 'active' });

export function NewProjectButton({ variant = 'default' }: { variant?: 'default' | 'outline' }) {
  // Dev only: in the build, this is false and the rest is left out of the deployed site.
  if (!import.meta.env.DEV) return null;
  return <NewProject variant={variant} />;
}

function NewProject({ variant }: { variant: 'default' | 'outline' }) {
  const me = useMe();
  const manifest = useManifest();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [created, setCreated] = useState<string | null>(null);
  // The system most of this studio's projects use, so a new one starts where the others are; else the studio's default.
  const used = allPrototypes(manifest)
    .filter(p => p.contributorKey === 'visuals' && p.system && SYSTEMS[p.system])
    .map(p => p.system!);
  const usual = used.sort((a, b) => used.filter(x => x === b).length - used.filter(x => x === a).length)[0];
  const initial = usual ?? (SYSTEMS[defaultSystemKey()] ? defaultSystemKey() : Object.keys(SYSTEMS)[0] ?? '__none');
  const [system, setSystem] = useState(initial);
  // Open the new project once the manifest, rebuilt as its files appear, lists it.
  useEffect(() => {
    const project = created && data(manifest)?.projects.find(p => p.studioId === created);
    if (project) {
      setCreated(null);
      setOpen(false);
      void navigate({ to: projectHref(project) as never });
    }
  }, [created, manifest, navigate]);
  if (!me) return null;

  async function create(form: FormData) {
    setSaving(true);
    setError(null);
    try {
      const systemId = system === '__none' ? null : (getSystem(system)?.studioId ?? null);
      const result = (await callModule('visuals', 'create', {
        title: String(form.get('title') ?? ''),
        line: String(form.get('line') ?? ''),
        systemId,
      })) as { project?: string; studioId?: string; error?: string };
      if (!result?.studioId) throw new Error(result?.error ?? 'Couldn’t start this project.');
      setCreated(result.studioId);
    } catch (e) {
      setError((e as Error).message);
      setSaving(false);
    }
  }

  return (
    <>
      <Button
        variant={variant}
        onClick={() => {
          setSystem(initial);
          setSaving(false);
          setOpen(true);
        }}
      >
        <HugeiconsIcon icon={Add01Icon} data-icon='inline-start' /> New project
      </Button>
      <Dialog
        open={open}
        onOpenChange={o => {
          setError(null);
          setOpen(o);
        }}
      >
        <DialogContent>
          <form key={String(open)} action={create} className='grid gap-4'>
            <DialogHeader>
              <DialogTitle>New project</DialogTitle>
              <DialogDescription>A project holds the visuals for one piece of work, like a case study or a launch.</DialogDescription>
            </DialogHeader>
            <label className='grid gap-1.5 text-sm font-medium'>
              Name
              <Input name='title' required maxLength={80} autoFocus placeholder='Checkout redesign' />
            </label>
            <label className='grid gap-1.5 text-sm font-medium'>
              Line
              <Input name='line' maxLength={120} placeholder='Acme · Case study' />
              <span className='text-xs font-normal text-muted-foreground'>A few words that introduce it: the company, or what kind of work it is.</span>
            </label>
            <div className='grid gap-1.5'>
              <label id='visuals-system-label' className='text-sm font-medium'>
                System
              </label>
              <Select
                items={[
                  ...Object.entries(SYSTEMS).map(([value, spec]) => ({ value, label: spec.label })),
                  { value: '__none', label: 'No system — custom styling' },
                ]}
                value={system}
                onValueChange={value => {
                  if (value) setSystem(value);
                }}
              >
                <SelectTrigger aria-labelledby='visuals-system-label' className='w-full'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(SYSTEMS).map(([id, spec]) => (
                    <SelectItem key={id} value={id}>
                      {spec.label}
                    </SelectItem>
                  ))}
                  <SelectItem value='__none'>No system — custom styling</SelectItem>
                </SelectContent>
              </Select>
              <p className='text-xs text-muted-foreground'>Its visuals are drawn with this system’s components and type.</p>
            </div>
            {error && (
              <p role='alert' className='text-sm text-destructive'>
                {error}
              </p>
            )}
            <DialogFooter>
              <Button type='button' variant='outline' onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type='submit' disabled={saving}>
                {saving ? 'Creating' : 'Create'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

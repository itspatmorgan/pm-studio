// Confirms deleting a prototype you own (or a section item you maintain), in dev. The whole folder goes to the Trash
// (src/platform/node/build/vite-files-plugin.js), and the app goes back to the item's index. A section names its items
// itself (a Visuals project), so its item gets the plain verb rather than "prototype".
import { useState } from 'react';
import { useNavigate, useRouter } from '@tanstack/react-router';
import { deletePrototype } from '#studio/data';
import type { PrototypeInfo } from '@/platform/app/data/types';
import { toast } from '@/platform/systems/studio/components/toast';
import { Button } from '@/platform/systems/studio/components/button';
import { isSectionKey } from '@/platform/core/roots';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/platform/systems/studio/components/dialog';

type Props = { proto: PrototypeInfo; open: boolean; onOpenChange: (open: boolean) => void };

export default function DeletePrototypeDialog({ proto, open, onOpenChange }: Props) {
  const router = useRouter();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function remove() {
    setDeleting(true);
    setError(null);
    try {
      await deletePrototype(proto);
      onOpenChange(false);
      // Back to the item's own index: a module section's (/visuals) for its items, otherwise /prototypes. Keep that index's
      // filters in place if it's already open. Leave an open prototype before invalidating it.
      const index = isSectionKey(proto.contributorKey) ? `/${proto.contributorKey}` : '/prototypes';
      if (router.state.location.pathname !== index) await navigate({ to: index as never });
      toast.add({ title: `Moved “${proto.title}” to the Trash` });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setDeleting(false);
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
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Delete “{proto.title}”?</DialogTitle>
          <DialogDescription>
            Everything in it moves to the Trash, where you can restore it. Its link stops working until you do.
          </DialogDescription>
        </DialogHeader>
        {error && (
          <p role='alert' className='text-sm text-destructive'>
            {error}
          </p>
        )}
        <DialogFooter>
          <Button variant='outline' onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant='destructive' disabled={deleting} onClick={remove}>
            {deleting ? 'Deleting' : isSectionKey(proto.contributorKey) ? 'Delete' : 'Delete prototype'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

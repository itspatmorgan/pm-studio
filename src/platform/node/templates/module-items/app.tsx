// __LABEL__ in the app: a button on the rail and its page at /__ID__, listing its items as cards. Each item opens at
// /__ID__/<id> in the platform's item viewer, with its own navigation and menu; the module's own item page, file tree
// changes and how its files are described elsewhere go in `itemType` (src/platform/context/modules.md).
import { useEffect, useState } from 'react';
import { createRoute, useNavigate } from '@tanstack/react-router';
import { Folder01Icon } from '@hugeicons/core-free-icons';
import { CollectionCard, ItemGrid, ItemMenu, type ModuleApp } from '#studio/ui';
import { APP_NAME, callModule, prototypeLink, useManifest, useMe } from '#studio/data';
import { Button, Input } from '#studio/components';

function Index() {
  const manifest = useManifest();
  const me = useMe();
  const navigate = useNavigate();
  const items = manifest.sections['__ID__'] ?? [];
  const [title, setTitle] = useState('');
  const [error, setError] = useState<string | null>(null);
  // A new item opens once the manifest has it (the dev server rebuilds it when the item's meta.json appears).
  const [created, setCreated] = useState<string | null>(null);
  useEffect(() => {
    if (created && items.some(item => item.studioId === created)) void navigate({ to: `/__ID__/${created}` as never });
  }, [created, items, navigate]);

  async function create() {
    setError(null);
    try {
      const { studioId } = await callModule<{ studioId: string }>('__ID__', 'create', { title });
      setCreated(studioId);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <div className='mx-auto grid max-w-5xl gap-6 p-8'>
      <h1 className='text-2xl font-semibold text-foreground'>__LABEL__</h1>
      {import.meta.env.DEV && me && (
        <form
          className='flex max-w-md gap-2'
          onSubmit={event => {
            event.preventDefault();
            void create();
          }}
        >
          <Input value={title} onChange={e => setTitle(e.target.value)} placeholder='Title' aria-label='Title' />
          <Button type='submit' disabled={!title.trim()}>
            New item
          </Button>
        </form>
      )}
      {error && (
        <p role='alert' className='text-sm text-destructive'>
          {error}
        </p>
      )}
      <ItemGrid>
        {items.map(item => (
          <li key={item.studioId ?? item.id} className='group/card-wrap relative'>
            <CollectionCard link={prototypeLink(item)} icon={Folder01Icon} title={item.title} />
            <ItemMenu proto={item} />
          </li>
        ))}
      </ItemGrid>
    </div>
  );
}

export default {
  icon: Folder01Icon,
  rail: 'top',
  order: 50,
  routes: root => [
    createRoute({
      getParentRoute: () => root,
      path: '__ID__',
      head: () => ({ meta: [{ title: `__LABEL__ — ${APP_NAME}` }] }),
      component: Index,
    }),
  ],
} satisfies ModuleApp;

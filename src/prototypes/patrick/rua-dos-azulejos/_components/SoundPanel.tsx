// Beside the desk, when it's wanted: notes on moments in a take, and mixes worth keeping.
import { useState } from 'react';
import { Button } from '@/systems/material/components/button';
import { IconButton } from '@/systems/material/components/icon-button';
import { cn } from '@/systems/material/libraries/class-names';
import type { MixVersion } from '../_data/mixVersions';
import { TAGS, type SoundNote } from '../_data/soundNotes';
import { span, trackName, type Selection } from './SoundParts';

export function Versions({ versions, scene, sceneName, comparing, onCompare, onUse, onKeep }: { versions: MixVersion[]; scene: keyof MixVersion['mix']; sceneName: string; comparing: string | null; onCompare: (id: string) => void; onUse: (version: MixVersion) => void; onKeep: (name: string) => void }) {
  const [name, setName] = useState('');
  return (
    <>
      <form
        onSubmit={event => {
          event.preventDefault();
          if (!name.trim()) return;
          onKeep(name.trim());
          setName('');
        }}
        className="flex items-center gap-2"
      >
        <input
          aria-label="Name for this version"
          value={name}
          maxLength={60}
          onChange={event => setName(event.target.value)}
          placeholder="Name this mix to keep it"
          className="h-10 min-w-0 flex-1 rounded-xs border border-outline bg-transparent px-3 text-body-medium outline-none placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary"
        />
        <Button type="submit" variant="tonal" disabled={!name.trim()}>
          Keep
        </Button>
      </form>
      {versions.map(version => (
        <article key={version.id} className="flex flex-col gap-2 rounded-md bg-surface-container p-3">
          <h2 className="text-title-small">{version.name}</h2>
          {version.about[scene] && <p className="text-body-medium whitespace-pre-line text-on-surface-variant">{version.about[scene]}</p>}
          <div className="flex gap-1">
            <Button variant="text" aria-pressed={comparing === version.id} onClick={() => onCompare(version.id)}>
              {comparing === version.id ? 'Stop comparing' : 'Compare'}
            </Button>
            <Button variant="text" onClick={() => onUse(version)} title={`Puts ${sceneName.toLowerCase()} back to this version. You can undo it.`}>
              Use for {sceneName.toLowerCase()}
            </Button>
          </div>
        </article>
      ))}
    </>
  );
}

export function NoteCard({ number, note, onOpen }: { number: number; note: SoundNote; onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} className="state-layer flex w-full cursor-pointer flex-col gap-1 rounded-md bg-surface-container p-3 text-left">
      <span className="flex items-center gap-2 text-label-medium text-on-surface-variant tabular-nums">
        <span className={cn('grid size-5 shrink-0 place-items-center rounded-full text-label-small', note.status === 'done' ? 'bg-surface-container-highest' : 'bg-primary text-on-primary')}>{number}</span>
        {trackName(note.layer)}, {span(note)}
        {note.status === 'done' && <span className="ml-auto">Done</span>}
      </span>
      {note.tags.length > 0 && <span className="text-title-small">{note.tags.join(', ')}</span>}
      {note.text && <span className="text-body-medium whitespace-pre-wrap">{note.text}</span>}
      {!note.text && !note.tags.length && <span className="text-body-medium text-on-surface-variant">Open it to say what you heard</span>}
      {note.reply && <span className="mt-1 border-l-2 border-outline-variant pl-3 text-body-medium text-on-surface-variant">{note.reply}</span>}
    </button>
  );
}

export function NoteForm({ title, note, selection, onSave, onCancel, onStatus }: { title: string; note?: SoundNote; selection: Selection; onSave: (tags: string[], text: string) => void; onCancel: () => void; onStatus?: (status: SoundNote['status']) => void }) {
  const [tags, setTags] = useState(note?.tags ?? []);
  const [text, setText] = useState(note?.text ?? '');
  return (
    <form
      onSubmit={event => {
        event.preventDefault();
        onSave(tags, text);
      }}
      className="flex flex-col gap-3 rounded-lg bg-surface-container-high p-4"
    >
      <div>
        <h2 className="text-title-medium">{title}</h2>
        <p className="text-body-medium text-on-surface-variant tabular-nums">
          {trackName(selection.layer)}, {span(selection)}
        </p>
      </div>
      <div role="group" aria-label="What you heard" className="flex flex-wrap gap-2">
        {TAGS.map(tag => (
          <button
            key={tag}
            type="button"
            aria-pressed={tags.includes(tag)}
            onClick={() => setTags(all => (all.includes(tag) ? all.filter(each => each !== tag) : [...all, tag]))}
            className="state-layer h-8 cursor-pointer rounded-sm border border-outline-variant px-3 text-label-large text-on-surface-variant aria-pressed:border-transparent aria-pressed:bg-secondary-container aria-pressed:text-on-secondary-container"
          >
            {tag}
          </button>
        ))}
      </div>
      <textarea
        aria-label="Note"
        rows={3}
        value={text}
        onChange={event => setText(event.target.value)}
        onKeyDown={event => {
          if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) onSave(tags, text);
          if (event.key === 'Escape') onCancel();
        }}
        placeholder="What you hear, or what you’d like instead"
        className="w-full resize-y rounded-xs border border-outline bg-transparent p-3 text-body-large outline-none placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary"
      />
      {note?.reply && <p className="border-l-2 border-outline-variant pl-3 text-body-medium text-on-surface-variant">{note.reply}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit">Save</Button>
        <Button variant="text" onClick={onCancel}>
          {note ? 'Close' : 'Cancel'}
        </Button>
        {note && onStatus && (
          <span className="ml-auto flex">
            <IconButton icon={note.status === 'done' ? 'undo' : 'check'} label={note.status === 'done' ? 'Open again' : 'Mark as done'} onClick={() => onStatus(note.status === 'done' ? 'open' : 'done')} />
            <IconButton icon="delete" label="Remove note" onClick={() => onStatus('removed')} />
          </span>
        )}
      </div>
    </form>
  );
}

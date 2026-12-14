/** @studio-id tc3b4fm8y98jv6nx */
import { useSearchParams } from '@module/prototypes';
import PatternsTool, { settingsFromSearch } from './_components/PatternsTool';

// Pattern Engine: the editor for the WebGL pattern engine in @itspatmorgan/kit, which draws every article's art on
// itspatmorgan.com. Each article's art links here with its pattern, seed and settings in the address, and its slug, so
// the editor opens on it. A new link starts the editor over.
export default function PatternEngine() {
  const search = useSearchParams();
  const article = search.get('article');
  return (
    <div key={search.toString()} className="flex h-dvh flex-col">
      <header className="flex h-[3.25rem] shrink-0 items-center justify-between gap-4 border-b border-border px-6">
        <h1 className="text-base font-medium text-foreground">Pattern Engine</h1>
        {article && <p className="min-w-0 truncate font-mono text-xs text-muted-foreground">Art for {article}</p>}
      </header>
      <div className="min-h-0 flex-1">
        <PatternsTool initial={settingsFromSearch(search)} />
      </div>
    </div>
  );
}

/** @studio-id tc3b4fm8y98jv6nx */
import { useState } from 'react';
import { useSearchParams } from '@module/prototypes';
import { Tabs, TabsList, TabsTrigger } from '@/systems/website/components/tabs';
import PatternEngineTool from './_components/PatternEngineTool';
import PatternsTool, { settingsFromSearch } from './_components/PatternsTool';

// Pattern Engine: where Patrick tries and understands the generative art in @itspatmorgan/kit.
// Patterns is the WebGL pattern engine: sixteen patterns, still or moving, dark or light, standard or ASCII, with a meter.
// Article art is the editor for the first engine, which still draws every article's visual on itspatmorgan.com; each
// article's visual links here with its settings in the address (bg, generator, seed), so that link opens Article art.
// A new link starts the editor over.
export default function PatternEngine() {
  const search = useSearchParams();
  const fromArticle = search.has('generator') || search.has('type');
  const [tool, setTool] = useState<'patterns' | 'article'>(fromArticle ? 'article' : 'patterns');
  return (
    <div key={search.toString()} className="flex h-dvh flex-col">
      <header className="flex h-[3.25rem] shrink-0 items-center justify-between gap-4 border-b border-border px-6">
        <h1 className="text-base font-medium text-foreground">Pattern Engine</h1>
        <Tabs value={tool} onValueChange={(v) => setTool(v as typeof tool)}>
          <TabsList>
            <TabsTrigger value="patterns">Patterns</TabsTrigger>
            <TabsTrigger value="article">Article art</TabsTrigger>
          </TabsList>
        </Tabs>
      </header>
      <div className="min-h-0 flex-1 [--pattern-engine-height:calc(100dvh-3.25rem)]">
        {tool === 'patterns' ? <PatternsTool initial={settingsFromSearch(search)} /> : <PatternEngineTool search={search} />}
      </div>
    </div>
  );
}

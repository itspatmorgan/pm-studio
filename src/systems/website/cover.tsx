import SublimeCard from '@itspatmorgan/kit/sublime/SublimeCard';
import { Badge } from './components/badge';
import { Button } from './components/button';
import { Logo } from './components/logo';

// The old Website system on its card in Systems: the mark, its controls and a demo from its case studies.
export default function Cover() {
  return (
    <div className="grid h-full grid-cols-[1fr_244px]">
      <div className="flex flex-col justify-between p-7">
        <Logo className="size-10" />
        <div>
          <p className="text-3xl font-medium tracking-tight">Website (old)</p>
          <div className="mt-3 flex gap-2"><Badge variant="secondary">Design</Badge><Badge variant="outline">Writing</Badge></div>
        </div>
        <div className="flex gap-2"><Button>Read</Button><Button variant="outline">Subscribe</Button></div>
      </div>
      <div className="relative mr-7 aspect-[4/3] self-center overflow-hidden rounded-xl border border-border bg-card"><SublimeCard /></div>
    </div>
  );
}

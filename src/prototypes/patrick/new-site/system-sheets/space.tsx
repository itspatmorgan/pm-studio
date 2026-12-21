/** @studio-id 705xfh5mzrdn5zdk */
import type { ReactNode } from 'react';
import { Field } from '@/systems/paper/components/hatch';
import { body, name, small } from '@/systems/paper/components/type';
import { Entry, Sheet } from '../_components/sheet';

// A page at half its size, with the gaps filled in. Each gap is the token itself, so it's always the one in use.

const Gap = ({ of, says }: { of: string; says: string }) => (
  <div className="relative bg-(--stock)/45" style={{ height: `calc(${of} / 2)` }}>
    <span className={`${small} absolute inset-y-0 left-full ml-6 flex items-center whitespace-nowrap`}>{says}</span>
  </div>
);
const Box = ({ h, className = '', children }: { h: number; className?: string; children?: ReactNode }) => <div className={`grid place-items-center border border-(--line) ${small} ${className}`} style={{ height: h }}>{children}</div>;
const Bar = ({ children }: { children: ReactNode }) => <div className="relative grid h-12 grid-cols-[1.5rem_1fr_1.5rem] border border-(--line)"><Field quiet hatch="diagonal" /><p className={`${small} flex items-center border-x border-(--line) px-4`}>{children}</p><Field quiet hatch="diagonal" /></div>;
const Item = ({ children }: { children: ReactNode }) => (
  <div className="grid grid-cols-12 gap-x-5"><Box h={44} className="col-span-4">Name and line</Box><div className="col-span-8"><Box h={170}>{children}</Box><Gap of="16px" says="16px to a caption" /><Box h={18} className="w-1/2" /></div></div>
);

export default function Space() {
  return (
    <Sheet title="Space" says="A wider gap always means something new begins. Everything in a row hangs from one line, at the top of its capitals.">
      <div className="grid grid-cols-[590px_1fr] gap-x-[390px] border-t border-(--line) pt-9">
        <div>
          <Gap of="var(--section)" says="--section, 120px. Over every page’s title" />
          <Box h={40}>Page title</Box>
          <Gap of="var(--opening)" says="--opening, 80px. Under it, to what the page is" />
          <Box h={70}>What the page is</Box>
          <Gap of="var(--section)" says="--section, 120px. Before a part" />
          <Bar>A part of the page</Bar>
          <Gap of="var(--section)" says="--section, 120px. The same under its bar" />
          <Item>Figure</Item>
          <Gap of="var(--item)" says="--item, 80px. Between things in a part; --apart, 160px, when each carries a lot" />
          <Item>Figure</Item>
          <Gap of="40px" says="40px to closer looks at it" />
          <div className="grid grid-cols-12 gap-x-5"><div className="col-span-8 col-start-5 grid grid-cols-3 gap-2.5">{[1, 2, 3].map(i => <Box key={i} h={90} />)}</div></div>
          <Gap of="var(--section)" says="--section, 120px. Before the next" />
          <Bar>The next part</Bar>
        </div>
        <div>
          <p className={name}>On a phone</p>
          <dl className={`${body} mt-3 grid grid-cols-[1fr_auto] gap-y-2 [&>dd]:text-foreground`}><dt>--section</dt><dd>72px</dd><dt>--item</dt><dd>56px</dd><dt>--apart</dt><dd>96px</dd><dt>--opening</dt><dd>48px</dd></dl>
        </div>
      </div>
      <div className="mt-14">
        <Entry name="The sheet" code="--sheet, wide" says="Every page’s column."><div className="grid h-16 w-full grid-cols-12 gap-x-4">{Array.from({ length: 12 }, (_, i) => <i key={i} className="bg-(--stock)/45" />)}</div><p className={`${small} mt-3`}>1180px with 40px margins, in 12 columns: words in four, the figure in eight</p></Entry>
        <Entry name="Reading" code="--prose, Prose" says="Anything like an article."><i className="block h-16 w-(--prose) bg-(--stock)/45" /><p className={`${small} mt-3`}>608px</p></Entry>
      </div>
    </Sheet>
  );
}

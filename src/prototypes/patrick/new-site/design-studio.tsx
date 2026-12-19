/** @studio-id 01w99kx8sxvhv9ca */
import { useState } from 'react';
import { button } from '@/systems/paper/components/button';
import { Films } from '@/systems/paper/components/film';
import { COLUMNS, Section, wide } from '@/systems/paper/components/section';
import { Signature } from '@/systems/paper/components/signature';
import { link, Out, serif, statement } from '@/systems/paper/components/type';
import { places } from './_data/films';
import { REPOSITORY, SITE } from './_data/site';
import { Site } from './_components/site';

// Design Studio's own page: what it is, its four places each in use, and his note on why it exists. The words are the live page's.

const GUIDE = `${REPOSITORY}/blob/v0.1.3/src/platform/context/installing.md`;
const PROMPT = `Install Design Studio from release v0.1.3 using ${GUIDE}. Use the repository installation guide without a plugin installer. Help me choose a folder, preserve existing files, and verify the running preview. Then help me open the Design Studio folder in my agent harness.`;

/** What the live page says of each, where it says something. */
const words: Record<string, string> = {
  Prototypes: 'Context, flows, screens and canvases sit side by side. Your agent builds them, and you refine them in the same place.',
  Systems: 'A system holds your theme, components and rules. Keep one for each job. Each prototype names the system it builds with.',
};
// One array each, so a film isn't started over when the page draws again.
const films = places.map(p => ({ name: p.name, only: [p] }));

function Copy() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PROMPT);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      window.open(GUIDE, '_blank', 'noopener');
    }
  };
  return <button type="button" onClick={copy} className={button()}><span aria-live="polite">{copied ? 'Copied. Paste it into your agent' : 'Copy setup prompt'}</span></button>;
}

export default function DesignStudio() {
  return (
    <Site in="design-studio">
      <header className={`${wide} pt-10 md:pt-16`}>
        <h1 className={`${statement} -ml-[0.03em] text-[3rem] leading-[1.02] md:text-[clamp(4rem,7.4vw,6.75rem)]`}>Design with intent. Build with an agent.</h1>
        <div className={`${COLUMNS} mt-8 items-end md:mt-12`}>
          <p className={`${serif} text-[1.375rem] leading-[1.3] text-pretty italic md:col-span-7 md:text-[1.75rem]`}>An open-source prototype sandbox for designers and product managers who build with agents.</p>
          <p className="flex flex-wrap items-center gap-x-6 gap-y-3 text-[15px] md:col-span-5 md:justify-end">
            <Copy />
            <a href={`${SITE}/design-studio-demo/`} className={link}>Live demo</a>
            <a href={REPOSITORY} target="_blank" rel="noopener noreferrer" className={`${link} inline-flex items-center gap-1`}>GitHub <Out /></a>
          </p>
        </div>
      </header>
      {films.map((f, i) => (
        <section key={f.name} className={`${wide} ${i ? 'mt-(--item)' : 'mt-12 md:mt-20'}`}>
          <div className={`${COLUMNS} mb-6 items-baseline gap-y-2! md:mb-8`}>
            <h2 className={`${serif} text-[2rem] leading-[1.1] tracking-[-0.015em] md:col-span-4 md:text-[2.75rem]`}>{f.name}</h2>
            {words[f.name] && <p className="max-w-[56ch] text-[16px] leading-relaxed text-pretty text-muted-foreground md:col-span-7 md:col-start-6">{words[f.name]}</p>}
          </div>
          <Films places={f.only} />
        </section>
      ))}
      <Section part="note" title="A note from the creator" hatch="cross">
        <div className={`${serif} ${wide} mt-(--section)`}>
          <div className="mx-auto max-w-[41rem] space-y-[1.1em] text-[1.25rem] leading-[1.55] text-pretty md:text-[1.4375rem]">
            <p>Hello friend,</p>
            <p>Design Studio is something I’ve wanted to exist for years.</p>
            <p>Over a decade ago, I started my tech career as a front-end developer embedded on a product design team. Prototyping and design technology have been central to my work ever since. This year, coding agents finally made it possible to build the environment I’d imagined and make that way of working accessible to more teams.</p>
            <p>Design Studio carries years of thinking and experimentation, shaped by using early versions with my teammates at Sublime Security. Their support and our day-to-day product and marketing work helped make it what it is.</p>
            <p>I’m sharing Design Studio freely and openly to help bring more good design into the world. I hope the community will make it better together. Explore the code on GitHub, adapt it, or contribute.</p>
            <p>I’d love to see what you build, hear what gets in your way, and help you make Design Studio fit your team.</p>
            <div className="pt-6"><Signature /></div>
          </div>
        </div>
      </Section>
    </Site>
  );
}

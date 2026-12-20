/** @studio-id d2tyfv5vnc1cke4n */
import { useState } from 'react';
import { Block } from '@/systems/paper/components/hatch';
import { PrincipleDrawing, PrincipleSheet, principles, sections } from '@/systems/paper/components/principle-drawing';
import { wide } from '@/systems/paper/components/section';
import { usePhone, useReduced } from '@/systems/paper/components/theme-hooks';
import { link, Out, serif } from '@/systems/paper/components/type';
import { Site } from './_components/site';

// The fifty principles of Unknown Arts. Every one has a drawing that shows the idea happening, and along the drawing is from before to
// after. All fifty on one sheet come first, which is a thing to explore by itself.

function Entry({ i, wide }: { i: number; wide?: boolean }) {
  const p = principles[i];
  const words = (
    <>
      <p className="text-[14px] text-muted-foreground tabular-nums">{i + 1}</p>
      <h4 className={`${serif} mt-2 tracking-[-0.02em] text-balance ${wide ? 'text-[2.25rem] leading-[1.05] font-[380] lg:text-[clamp(2.75rem,4.4vw,4rem)]' : 'text-[1.625rem] leading-[1.08]'}`}>{p.title}</h4>
      <p className={`${serif} mt-3 leading-[1.45] text-pretty text-muted-foreground ${wide ? 'max-w-[34ch] text-[1.25rem] lg:mt-5' : 'max-w-[38ch] text-[1.125rem]'}`}>{p.text}</p>
      {p.href && (
        <a href={p.href} target="_blank" rel="noopener noreferrer" aria-label={`Where I first wrote about “${p.title}”`} className={`${link} mt-3 inline-flex items-center gap-1 text-[14px] !text-muted-foreground hover:!text-foreground`}>
          The essay <Out size={12} />
        </a>
      )}
    </>
  );
  if (!wide)
    return (
      <li id={`p-${i + 1}`} className="scroll-mt-16">
        <PrincipleDrawing ruled i={i} />
        <div className="mt-5">{words}</div>
      </li>
    );
  return (
    <li id={`p-${i + 1}`} className="grid scroll-mt-16 items-center gap-x-16 gap-y-6 sm:col-span-2 lg:col-span-3 lg:grid-cols-12">
      <PrincipleDrawing ruled i={i} className="lg:col-span-7" />
      <div className="lg:col-span-5">{words}</div>
    </li>
  );
}

const starts = sections.map((_, s) => sections.slice(0, s).reduce((n, x) => n + x.items.length, 0));

export default function Principles() {
  const still = useReduced();
  const phone = usePhone();
  const [at, setAt] = useState(5);
  const [across, setAcross] = useState(0.72);
  const go = (i: number) => document.getElementById(`p-${i + 1}`)?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: phone ? 'start' : 'center' });
  return (
    <Site in="writing">
    <article className={wide}>
      <section className="flex flex-col gap-8 pt-(--section) pb-(--section) lg:gap-12">
        <header className="grid items-end gap-x-14 gap-y-5 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h1 className={`${serif} [text-box:trim-start_cap_alphabetic] text-[2.5rem] leading-[1.05] font-[380] tracking-[-0.02em] text-balance lg:text-[clamp(2.75rem,4.8vw,4.25rem)]`}>What I believe about making things</h1>
            <p className={`${serif} mt-4 text-[1.25rem] leading-snug italic md:mt-5 md:text-[1.375rem]`}>Learned over a lifetime of creative work</p>
          </div>
          <div className="lg:col-span-5">
            <p className="text-[14px] text-muted-foreground tabular-nums">{at + 1}</p>
            <p className={`${serif} mt-1 text-[1.625rem] leading-[1.08] tracking-[-0.015em] text-balance lg:text-[2rem]`}>{principles[at].title}</p>
          </div>
        </header>
        <ol className="grid grid-cols-5 gap-x-2 gap-y-3 lg:grid-cols-10 lg:gap-x-4 lg:gap-y-5">
          {principles.map((p, i) => (
            <li key={p.title}>
              <button
                type="button"
                aria-label={`${i + 1}. ${p.title}`}
                onClick={() => go(i)}
                onFocus={() => setAt(i)}
                onPointerMove={e => {
                  if (e.pointerType !== 'mouse') return;
                  const box = e.currentTarget.getBoundingClientRect();
                  setAt(i);
                  setAcross(Math.max(0, Math.min(1, (e.clientX - box.left) / box.width)));
                }}
                className={`block w-full cursor-pointer border p-1 transition-[background-color,color,border-color] duration-150 ${at === i ? 'border-(--pen) bg-(--stock) text-(--on-stock)' : 'border-foreground/20 text-(--pen)'}`}
              >
                <PrincipleSheet i={i} t={at === i ? across : 0.85} className="w-full" />
              </button>
            </li>
          ))}
        </ol>
      </section>
      {sections.map((s, n) => {
        const first = starts[n];
        // What's left over once the rows of three are full gets a row to itself, so none is left hanging.
        const rest = s.items.length - 1;
        const spare = rest % 3;
        return (
          <section key={s.name} className="pb-20 lg:pb-32">
            <Block hatch="ruled" title={s.name} side={`${first + 1} to ${first + s.items.length}`} />
            <ol className="mt-10 grid gap-x-12 gap-y-16 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-y-24">
              {s.items.map((p, k) => (
                <Entry key={p.title} i={first + k} wide={k === 0 || k > rest - spare} />
              ))}
            </ol>
          </section>
        );
      })}
    </article>
    </Site>
  );
}

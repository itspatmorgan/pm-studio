import type { ReactNode } from 'react';
import { body, heading, name as named, small } from '@/systems/paper/components/type';

// A sheet of the design system's canvas. Everything on one is Paper's own, so it shows what the system is now.

export function Sheet({ title, says, children }: { title: string; says: string; children: ReactNode }) {
  return (
    <main className="min-h-screen bg-background px-20 pt-20 pb-24 text-foreground">
      <header className="mb-14 grid grid-cols-12 items-end gap-x-10">
        <h1 className={`${heading} col-span-7`}>{title}</h1>
        <p className={`${body} col-span-5`}>{says}</p>
      </header>
      {children}
    </main>
  );
}

/** One thing on a sheet: what it's called in code and what it's for, beside it. */
export function Entry({ name, code, says, children }: { name: string; code?: string; says?: ReactNode; children: ReactNode }) {
  return (
    <section className="grid grid-cols-[17rem_minmax(0,1fr)] gap-x-14 border-t border-(--line) py-9">
      <div>
        <h2 className={named}>{name}</h2>
        {code && <p className={`${small} mt-2 font-mono text-[13px]!`}>{code}</p>}
        {says && <p className={`${body} mt-2`}>{says}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

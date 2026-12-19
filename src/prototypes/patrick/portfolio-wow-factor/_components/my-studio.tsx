import { COLUMNS, link, Out } from './grid';
import { measure, serif } from './book';
import { Knoll } from './knoll';

// Design Studio, the open-source project: what it is in one line and the way to its page, everything in it laid out on one
// plate, then what it's like to work with. Building it at Sublime is told in Work.

const SITE = 'https://itspatmorgan.com';

export function DesignStudio() {
  return (
    <div className={`${measure} mt-12 md:mt-20`}>
      <div className={`${COLUMNS} items-end`}>
        <p className={`${serif} max-w-[26ch] text-[1.75rem] leading-[1.15] tracking-[-0.01em] md:col-span-8 md:text-[2.125rem]`}>An open-source studio for prototyping, with every part of the work in one place.</p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 md:col-span-4 md:justify-end">
          <a href={`${SITE}/design-studio`} className="rounded-full bg-foreground px-5 py-2.5 text-[14px] text-background transition-opacity hover:opacity-85">
            Explore Design Studio
          </a>
          <a href="https://github.com/itspatmorgan/design-studio" target="_blank" rel="noopener noreferrer" className={`${link} inline-flex items-center gap-1 text-[14px]`}>
            GitHub
            <Out />
          </a>
        </div>
      </div>
      <div className="mt-10 md:mt-16">
        <Knoll />
      </div>
      <figure className={`${COLUMNS} mt-12 items-end md:mt-16`}>
        <blockquote className={`${serif} max-w-[26ch] text-[1.625rem] leading-[1.15] tracking-[-0.01em] md:col-span-8`}>“We have essentially replaced Figma with this at Sublime.”</blockquote>
        <figcaption className="md:col-span-4 md:justify-self-end">
          <a href="https://x.com/JoeSalowitz/status/2114915923283120187" target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-3 text-[13px] leading-tight">
            <img src={`${SITE}/images/profiles/joe.avif`} alt="" className="size-9 rounded-full object-cover" loading="lazy" />
            <span>
              <span className="underline decoration-foreground/25 underline-offset-[3px] group-hover:decoration-foreground">Joe Salowitz</span> <Out size={12} className="align-[-1px] text-muted-foreground" />
              <span className="block text-muted-foreground">Product Designer at Sublime</span>
            </span>
          </a>
        </figcaption>
      </figure>
    </div>
  );
}

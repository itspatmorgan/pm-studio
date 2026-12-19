import type { ReactNode } from 'react';
import airport from '../../assets/about/personal-airport.jpg';
import dinner from '../../assets/about/personal-dinner.jpg';
import hollywood from '../../assets/about/personal-hollywood.jpg';
import living from '../../assets/about/living-room.jpg';
import signature from '../../assets/about/signature.png';
import backyard from '../../assets/community/backyard-host.jpg';
import evening from '../../assets/community/night-gathering.jpg';
import park from '../../assets/community/park-group-selfie.jpg';
import patio from '../../assets/community/patio-selfie.jpg';
import { social } from '@/systems/website/components/site-shell';
import { serif } from '../book';
import { link } from '../grid';
import { statement } from './home';
import { wide } from './shell';

// About, as itspatmorgan.com/about has it: a letter from him, read top to bottom and signed, word for word. The two paragraphs on community are
// his own from itspatmorgan.com/community. It's set as a feature in a paper is, in one column, and the photos are photos, whole and untouched.

/** A run of the letter. */
function Says({ children }: { children: ReactNode }) {
  return <div className={`${serif} mx-auto max-w-[41rem] space-y-[1.1em] text-[1.25rem] leading-[1.55] md:text-[1.4375rem] [&_p]:[text-wrap:pretty]!`}>{children}</div>;
}

type Photo = { src: string; alt: string; /** Width over height, as it was taken. */ shape: number };
/** Photos side by side at one height, none of them cropped. On a phone they go one under the other. */
function Photos({ of }: { of: Photo[] }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row md:gap-5">
      {of.map(p => (
        <div key={p.src} className="min-w-0 sm:basis-0" style={{ flexGrow: p.shape }}>
          <img src={p.src} alt={p.alt} loading="lazy" className="block w-full" style={{ aspectRatio: p.shape }} />
        </div>
      ))}
    </div>
  );
}

export function About() {
  return (
    <article className={`${wide} pt-10 md:pt-16`}>
      <header>
        <h1 className={`${statement} -ml-[0.03em] text-[3.25rem] leading-[1.02] md:text-[clamp(4.5rem,8.2vw,7.5rem)]`}>I’ve never been easy to put in a box.</h1>
        <p className={`${serif} mt-6 max-w-[46ch] text-[1.375rem] leading-[1.3] text-pretty italic md:mt-8 md:text-[1.75rem]`}>I’m a liberal arts kid who found his way through music, theater, advertising, code, design, writing, and a long-running fascination with making things.</p>
      </header>
      <img src={living} alt="Patrick sitting in a living room" className="mt-10 block aspect-[4/3] w-full object-cover object-[50%_62%] md:mt-14 md:aspect-[2/1]" />

      <div className="mt-12 space-y-12 md:mt-20 md:space-y-20">
        <Says>
          <p>I grew up in a small town in central Pennsylvania called Hollidaysburg. Yes, it’s real.</p>
          <p>I wasn’t one of those kids with a clear plan for what I wanted to be, but what I did have was a pretty strong instinct for what made me feel alive. In high school, that was choir, a cappella, and musical theater. In college, it was philosophy, studying abroad in Spain and Chile, and performing music and theater whenever I could. Those experiences taught me to explore, think, make, and have some fun while I’m at it!</p>
          <p>Since then, my life has been less of a straight line and more of a series of intuitive turns. I went into advertising because I was curious about creativity and business. I left it because I wanted to be closer to building things. I learned to code because I wanted a practical craft that could open doors. I moved into design because I cared more about the outcome than how it was built.</p>
          <p>From the outside, that might look like a bunch of pivots. From the inside, it felt more like following the energy from one room to the next. I’ve moved cities, changed disciplines, been confused, been lucky, been humbled, and had to rebuild my confidence more than once. But the winding parts have usually been where the good material is.</p>
        </Says>
        <Photos of={[{ src: airport, alt: 'Patrick in an airport while traveling', shape: 4 / 3 }, { src: dinner, alt: 'Patrick smiling at an outdoor dinner', shape: 3 / 2 }, { src: hollywood, alt: 'Patrick near the Hollywood sign', shape: 3 / 2 }]} />
        <Says>
          <p>These days, I live in Los Angeles. I design software, write about creativity and technology, and keep trying to build a life where the different parts of me get to talk to each other.</p>
          <p>A lot of that thinking now lives in <a href={social.newsletter} target="_blank" rel="noopener noreferrer" className={link}>Unknown Arts</a>, my newsletter about the evolving creative process in the age of AI. The name comes from the ancient story of Daedalus, who used his creativity to invent a way out of the labyrinth. I like that image because it feels close to the work I’m trying to do: looking for paths through today’s creative maze and paying attention to what those paths reveal about the future.</p>
          <p>I stay active in the creative community because the best ideas are shaped in conversation: showing up to other people’s events, hosting small gatherings of my own, and making room for people to compare notes in person.</p>
        </Says>
        <div className="space-y-3 md:space-y-5">
          <Photos of={[{ src: backyard, alt: 'A backyard conversation circle at a creative community gathering', shape: 3 / 2 }, { src: evening, alt: 'An evening gathering of creative professionals in Los Angeles', shape: 4 / 3 }]} />
          <Photos of={[{ src: park, alt: 'A group selfie from an LA creative picnic', shape: 4 / 3 }, { src: patio, alt: 'A small creative gathering around a patio table', shape: 3 / 2 }]} />
        </div>
        <Says>
          <p>Through Unknown Arts and in-person events, I try to support designers, builders, writers, and entrepreneurs who want to learn from each other without the pressure of the online hustle or oversized industry events.</p>
          <p>So, thanks for stopping by to my little corner of the Internet. I hope you find something here that sparks your curiosity.</p>
          <img src={signature} alt="Patrick" width={764} height={376} className="mt-10! h-auto w-40 dark:invert" />
          <p className="pt-8 text-[1.125rem] text-muted-foreground md:text-[1.25rem]">PS. If you want the longer version of my career story, I wrote about my <a href="https://www.unknownarts.com/p/my-pathless-path-into-technology" target="_blank" rel="noopener noreferrer" className={link}>pathless path into technology</a>.</p>
        </Says>
      </div>
    </article>
  );
}

import { useEffect, useRef, useState } from 'react';
import airport from '../../assets/about/personal-airport.jpg';
import dinner from '../../assets/about/personal-dinner.jpg';
import hollywood from '../../assets/about/personal-hollywood.jpg';
import living from '../../assets/about/living-room.jpg';
import backyard from '../../assets/community/backyard-host.jpg';
import evening from '../../assets/community/night-gathering.jpg';
import park from '../../assets/community/park-group-selfie.jpg';
import patio from '../../assets/community/patio-selfie.jpg';
import { serif } from '../book';
import { features } from '../content';
import { link, Out } from '../grid';
import book from '../living/living.module.css';
import { Scrub } from '../living/words';
import { Portrait } from '../portrait';
import wow from '../wow.module.css';
import { Cast } from './hatch';
import type { Ctl } from './knobs';
import { Rooms, Talk } from './scenes';
import { Wind } from './wind';

// Who he is. The first screen is his working life as one sentence that changes with the year, which runs by itself once and is
// then the visitor's. After it come the photos, the people, and the places he's talked about the work.

const say = `${wow.newsreader} ${book.say}`;
const FIRST = 2012;
const LAST = 2026;
/** What he was that year, to finish “In 2014, I”. */
const was = (year: number) =>
  year < 2013
    ? 'wrote brand strategy at Leo Burnett, an ad agency.'
    : year < 2017
      ? 'was a design engineer at American Express.'
      : year < 2019
        ? 'designed security software at Tenable.'
        : year < 2022
          ? 'designed website protection at Signal Sciences.'
          : year < 2024
            ? 'led design at JupiterOne, and started writing.'
            : year < 2025
              ? 'took a sabbatical, and wrote every week.'
              : 'design AI agents at Sublime, and build my own tools.';

const people = [
  { src: backyard, alt: 'A backyard conversation circle' },
  { src: evening, alt: 'An evening gathering in Los Angeles' },
  { src: patio, alt: 'A small gathering around a patio table' },
  { src: park, alt: 'A creative picnic in Los Angeles' },
];

export function AboutPage({ c }: { c: Ctl }) {
  const [year, setYear] = useState(FIRST);
  const taken = useRef(false);
  useEffect(() => {
    if (c.still) {
      // Asked to keep still, it's just today.
      const now = window.setTimeout(() => !taken.current && setYear(LAST));
      return () => window.clearTimeout(now);
    }
    const run = window.setInterval(() => {
      if (taken.current) return window.clearInterval(run);
      setYear(y => {
        if (y >= LAST) window.clearInterval(run);
        return Math.min(LAST, y + 1);
      });
    }, 620);
    return () => window.clearInterval(run);
  }, [c.still]);
  const take = (y: number) => {
    taken.current = true;
    setYear(Math.max(FIRST, Math.min(LAST, y)));
  };
  return (
    <article className="mx-auto max-w-(--sheet) px-6 sm:px-10 lg:px-12">
      <section className="flex flex-col gap-10 pt-10 lg:min-h-[calc(100dvh-72px)] lg:justify-between lg:gap-6 lg:pt-12 lg:pb-6">
        <h2 className={`${serif} min-h-[4.4em] max-w-[21ch] text-[2.5rem] leading-[1.06] font-[380] tracking-[-0.03em] lg:min-h-[2.2em] lg:max-w-none lg:text-[clamp(2.75rem,min(5vw,8.4dvh),5rem)]`}>
          In <Scrub value={year} min={FIRST} max={LAST} travel={14} room={4.2} label="The year" onChange={take} />, I {was(year)}
        </h2>
        <div className="relative h-[560px] lg:mt-10 lg:h-[min(600px,calc(100dvh-340px))] lg:min-h-[490px]">
          <Rooms year={year} onYear={take} />
        </div>
      </section>

      <section className="grid items-center gap-x-16 gap-y-10 pt-24 lg:grid-cols-12 lg:pt-36">
        <div className="relative aspect-[4/3] lg:col-span-7">
          <Cast hatch="cross" />
          <div className={`${wow.frame} relative size-full`}>
            <Wind src={living} alt="Patrick at home on his sofa, with a guitar on the wall" keep={[0.5, 0.52]} hint onHold={c.hold} className="size-full" />
          </div>
        </div>
        <div className={`${say} space-y-6 lg:col-span-5`}>
          <p>I grew up in a small town in central Pennsylvania called Hollidaysburg. Yes, it’s real.</p>
          <p>I never had a clear plan, but I knew what made me feel alive: choir, a cappella and musical theater, then philosophy, and studying abroad in Spain and Chile.</p>
        </div>
      </section>

      <section className="grid items-center gap-x-16 gap-y-10 pt-20 lg:grid-cols-12 lg:pt-32">
        <div className={`${say} space-y-6 max-lg:order-last lg:col-span-5`}>
          <p>I went into advertising because I was curious about creativity and business. I left it to be closer to building things. I moved into design because I cared more about the outcome than how it was built.</p>
          <p>From the outside, that might look like a bunch of pivots. From the inside, it felt more like following the energy from one room to the next.</p>
        </div>
        <div className="grid grid-cols-3 gap-4 lg:col-span-7 lg:gap-7">
          {([[hollywood, 'Patrick below the Hollywood sign', [0.25, 0.4]], [dinner, 'Patrick at dinner with chopsticks', [0.55, 0.4]], [airport, 'Patrick at an airport', [0.5, 0.6]]] as const).map(([src, alt, keep]) => (
            <div key={src} className="relative aspect-[3/4]">
              <Cast hatch="cross" />
              <div className={`${wow.frame} relative size-full`}>
                <Wind src={src} alt={alt} keep={[...keep]} onHold={c.hold} className="size-full" />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="pt-24 lg:pt-40">
        <h3 className={`${serif} max-w-[22ch] text-[2rem] leading-[1.04] font-[380] tracking-[-0.025em] text-balance lg:text-[3.25rem]`}>In Los Angeles, I bring people together who make things</h3>
        <div className="mt-8 grid grid-cols-2 gap-5 lg:mt-12 lg:gap-9">
          {people.map(p => (
            <div key={p.src} className="relative aspect-[4/3]">
              <Cast hatch="cross" />
              <div className={`${wow.frame} relative size-full overflow-hidden`}>
                <Portrait {...p} fine className="h-full" />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid items-center gap-x-16 gap-y-8 pt-24 lg:grid-cols-12 lg:pt-40">
        <div className="lg:col-span-4">
          <h3 className={`${serif} text-[2rem] leading-[1.04] font-[380] tracking-[-0.025em] text-balance lg:text-[3.25rem]`}>Hear how I think</h3>
          <p className="mt-5 max-w-[36ch] text-[17px] leading-relaxed text-pretty text-muted-foreground">I went on Dive Club to talk about Design Studio, the prototyping tool I built.</p>
          <p className="mt-6 flex flex-col items-start gap-3 text-[16px]">
            <a href={features[1].href} target="_blank" rel="noopener noreferrer" className={`${link} inline-flex items-center gap-1`}>
              My lesson on Maven, with Xinran Ma <Out />
            </a>
            <button type="button" onClick={() => c.visit('writing')} className={`${link} cursor-pointer text-left`}>
              My newsletter, Unknown Arts →
            </button>
          </p>
        </div>
        <div className="relative aspect-video lg:col-span-8">
          <Talk c={c} image={features[0].image} alt={features[0].alt} video="628c4YuxAEM" href={features[0].href} />
        </div>
      </section>
    </article>
  );
}

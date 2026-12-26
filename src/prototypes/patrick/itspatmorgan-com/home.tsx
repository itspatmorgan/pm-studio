/** @studio-id eraqz1r5kvftbfjp */
import { useEffect, useState } from 'react';
import { Link } from '@module/prototypes';
import { Button, button } from '@/systems/uads/components/button';
import { EssayTimeline, monthOf, useEssays } from '@/systems/uads/components/essay-timeline';
import { FeatherFall } from '@/systems/uads/components/feather-fall';
import { Detail, Details } from '@/systems/uads/components/figure';
import { FirstFeather } from '@/systems/uads/components/first-feather';
import { Films, Loop } from '@/systems/uads/components/film';
import { Cast, trim } from '@/systems/uads/components/hatch';
import { ChoosingARecord, ListeningRoom, MixingTheRoom, RoomLayers, type RecordId } from '@/systems/uads/components/listening-room';
import { Opens } from '@/systems/uads/components/opens';
import { Passage } from '@/systems/uads/components/ovid';
import { PatternField } from '@/systems/uads/components/pattern-field';
import { InBraille, InLockup, InRail, markSearch, PixelField } from '@/systems/uads/components/pixel-field';
import { PrintedPortrait } from '@/systems/uads/components/portrait';
import { PrincipleDrawing, principles } from '@/systems/uads/components/principle-drawing';
import { COLUMNS, Item, Section, wide } from '@/systems/uads/components/section';
import { social } from '@/systems/uads/components/site-shell';
import { House, Street, Wall } from '@/systems/uads/components/street';
import { useReduced } from '@/systems/uads/components/theme-hooks';
import { caption, heading, link, listed, Out, rowLink, serif, small, statement } from '@/systems/uads/components/type';
import { places } from './_data/films';
import { beginWith, BREAKDOWN, epigraph, features, MARK, MIXER, MY_STUDIO, PATTERNS, ROOM, ROOM_LAYERS, ROOM_MADE, RUA_MADE, STREET } from './_data/site';
import { Career } from './_components/career';
import { EssayLink } from './_components/essay-link';
import { GitHub } from './_components/github';
import { Intro } from './_components/intro';
import { Site } from './_components/site';
import styles from './_components/site.module.css';
import mixer from './hosted-media/mixer.mp4';
import mixerStill from './hosted-media/mixer.jpg';

// Who he is beside his portrait, where one feather comes to rest as the page opens, a drawing that divides as you pass it and turns into a feather beside the line from Ovid, then a title block for each part of what
// he does, with every thing named on the left before it's shown on the right. Every project is there to be used where it stands. It ends
// on the wings that the line from Ovid is about.

function Hero() {
  const still = useReduced();
  const go = (id: string) => document.querySelector(`[data-part="${id}"]`)?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
  return (
    <section className={styles.beat}>
      <div className={styles.sheet}>
        <div className={`${wide} pt-[calc(var(--beat)*4.5)] pb-[calc(var(--beat)*2.5)] max-md:pb-(--section)`}>
          <h1 className={`${statement} ${trim} -ml-[0.04em] text-[clamp(2.75rem,13.3vw,3.25rem)] md:text-[clamp(4.5rem,7.6vw,7rem)]`}>Patrick Morgan</h1>
          <p className={`${serif} ${trim} mt-[calc(var(--beat)*2)] text-[1.375rem] italic md:text-[2rem]`}>A staff product designer who builds.</p>
          <div className={`${COLUMNS} mt-[calc(var(--beat)*2.5)] gap-y-[calc(var(--beat)*3)]!`}>
            <div className="md:col-span-8"><Intro go={go} /></div>
            <div className="relative w-40 max-md:order-first md:col-span-4 md:col-start-9 md:w-full md:max-w-[272px] md:self-start md:justify-self-end">
              <Cast hatch="cross" />
              <div className="relative border border-(--pen)">
                <PrintedPortrait alt="Patrick Morgan" className="aspect-square" />
              </div>
              <FeatherFall />
            </div>
          </div>
        </div>
      </div>
      <FirstFeather>
        <blockquote className={wide}>
          <p className={`${serif} ${trim} max-w-[24ch] text-[2rem] leading-[1.18]! tracking-[-0.015em] italic md:text-[3.25rem]`}>{epigraph.english}</p>
          <footer className={`${caption} ${trim} mt-[calc(var(--beat)*2)] not-italic md:mt-[calc(var(--beat)*1.5)]`}>{epigraph.source}</footer>
        </blockquote>
      </FirstFeather>
    </section>
  );
}

function Studio() {
  return (
    <div className={`${wide} mt-(--under)`}>
      <div className={`${COLUMNS} items-end`}>
        <div className="md:col-span-7">
          <p className={`${heading} [text-box:trim-end_cap_alphabetic]`}>I designed this site with my own <span className="whitespace-nowrap">open-source</span> design tool</p>
        </div>
        <div className="md:col-span-4 md:col-start-9">
          {/* It stands on the last line of the words, and ends where the film does. */}
          <p className="flex flex-wrap items-center gap-3 text-[15px] whitespace-nowrap md:flex-row-reverse md:flex-nowrap">
            <Link to="design-studio" className={button()}>About Design Studio</Link>
            <GitHub />
          </p>
        </div>
      </div>
      <div className="mt-10 md:mt-16"><Films places={places} opens={<Opens name="My studio" label="Open my studio" {...MY_STUDIO} />} /></div>
    </div>
  );
}

const lisbon = () => {
  const [h, m] = new Date().toLocaleTimeString('en-GB', { timeZone: 'Europe/Lisbon', hour: '2-digit', minute: '2-digit' }).split(':').map(Number);
  return h + m / 60;
};

/** The street in the light it has in Lisbon right now, to walk along. Under it, how it's made. */
function Rua() {
  // Built ahead of time, the page can't know the visitor's hour: it's drawn at noon there and while it hydrates, then in Lisbon's light.
  const [real, setReal] = useState(12);
  const [hour, setHour] = useState<number | null>(null);
  useEffect(() => {
    setReal(lisbon());
    const t = window.setInterval(() => setReal(lisbon()), 30000);
    return () => window.clearInterval(t);
  }, []);
  return (
    <Item
      first
      name="Rua dos Azulejos"
      action={<Opens name="Rua dos Azulejos, in my studio" label="See how it was made" apart {...RUA_MADE} />}
      figure={
        <>
          <Street now={real} hour={hour} onHour={setHour} opens={<Opens name="Rua dos Azulejos" label="Visit the street" {...STREET} />} />
          <Details>
            <Detail name="Each house is six layers"><Opens name="The street, taken apart" {...BREAKDOWN}><House /></Opens></Detail>
            <Detail name="Seven traditions of tile"><Wall /></Detail>
            <Detail name="A mixer I built for its sound"><Opens name="Sound mixer" {...MIXER}><Loop src={mixer} poster={mixerStill} label="The street’s sound mixer, playing" className="aspect-square object-cover object-left-top" /></Opens></Detail>
          </Details>
        </>
      }
    >
      An interactive Lisbon street I made to explore Google’s AI models. Nano Banana 3 painted the houses and tiles, and Gemini 4 Neon helped build the first versions.
    </Item>
  );
}

/** The room his music plays in, silent here, with a record to put on. Under it, how it's made. */
function Room() {
  const [record, setRecord] = useState<RecordId | null>(null);
  return (
    <Item
      name="Unknown Arts Listening Room"
      action={<Opens name="Unknown Arts Listening Room, in my studio" label="See how it was made" apart {...ROOM_MADE} />}
      figure={
        <>
          <ListeningRoom record={record} onRecord={setRecord} opens={<Opens name="Unknown Arts Listening Room" label="Enter the room" {...ROOM} />} />
          <Details>
            <Detail name="Choosing a record to play"><ChoosingARecord /></Detail>
            <Detail name="A flat painting, lit layer by layer in code"><Opens name="The room, taken apart" {...ROOM_LAYERS}><RoomLayers /></Opens></Detail>
            <Detail name="Mixing the song changes the room"><MixingTheRoom /></Detail>
          </Details>
        </>
      }
    >
      A music player I designed as a place. It looks like 3D, but it’s a flat painting, made with Nano Banana and brought to life in code. Each instrument runs a part of the room, so mixing the song changes the scene.
    </Item>
  );
}

function Patterns() {
  return (
    <Item name="Pattern Engine" figure={<PatternField opens={search => <Opens name="Pattern Engine" label="Open the workbench" {...PATTERNS(search)} />} />}>
      A generative art engine I designed and built with WebGL shaders. It draws an original piece for every essay I publish.
    </Item>
  );
}

function Mark() {
  return (
    <Item
      name="Pixel Mark"
      figure={
        <>
          <PixelField opens={(mark, made) => <Opens name="Pixel Mark" label="Open the workbench" {...MARK(markSearch(mark, made))} />} />
          <Details>
            <Detail name="Two letters in braille"><InBraille /></Detail>
            <Detail name="Beside their names"><InLockup /></Detail>
            <Detail name="As a sidebar’s control"><InRail /></Detail>
          </Details>
        </>
      }
    >
      The logos I designed and animated for myself and for Design Studio. Each is a letter in braille, drawn with just four shapes.
    </Item>
  );
}

/** Eight of the fifty principles, the ones about making things well. Each draws itself as it's come to, and runs along under the pointer. */
function Fifty() {
  return (
      <ul className="grid grid-cols-2 gap-x-2.5 gap-y-8 sm:grid-cols-4 md:gap-x-3">
      {[34, 5, 27, 22, 13, 29, 11, 45].map(i => (
        <li key={i}>
          <PrincipleDrawing i={i} className="grid aspect-square place-items-center border border-(--line)" />
          <p className={`${caption} mt-3 leading-[1.3]!`}>{principles[i].title}</p>
        </li>
      ))}
    </ul>
  );
}

/** Every essay on a timeline, and under it the ones to begin with. */
function Essays() {
  const everyEssay = useEssays();
  // The ones to begin with.
  const picks = beginWith.map(slug => everyEssay.findIndex(e => e.slug === slug)).filter(i => i >= 0);
  return (
    <div>
      <figure>
        {/* The first year’s line is on the baseline of the title beside it. A phone’s stand clear of the way in above them. */}
        <div className="max-md:pt-4 md:-mt-[23px]"><EssayTimeline /></div>
        <figcaption className={`${caption} mt-5 md:mt-3 md:pl-11 lg:pl-14`}>Each line marks the day I published an essay</figcaption>
      </figure>
      <ul className="mt-10 border-b border-(--line)">
        {picks.map(i => (
          <li key={i} className="border-t border-(--line)">
            <EssayLink slug={everyEssay[i].slug} className="group flex items-baseline justify-between gap-x-8 gap-y-1 py-4 max-sm:flex-col">
              <span className={`${listed} ${rowLink}`}>{everyEssay[i].title}</span>
              <span className={`${small} shrink-0`}>{monthOf(everyEssay[i].date)}</span>
            </EssayLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Writing() {
  const everyEssay = useEssays();
  return (
    // Each of these ends in a list, so they stand as far apart as the projects do.
    <div className="[--item:var(--apart)]">
      <Item
        first
        name="Unknown Arts"
        action={
          <p className="flex flex-wrap items-center gap-x-5 gap-y-3 text-[15px]">
            <Button href={social.newsletter} out>Subscribe <Out /></Button>
            <Link to="writing" className={link}>All {everyEssay.length} essays →</Link>
          </p>
        }
        figure={<Essays />}
      >
        My newsletter on AI, design and systems thinking, with 7,800+ readers.
      </Item>
      <Item
        name="50 principles for makers"
        action={<Link to="principles" className={button()}>See all 50</Link>}
        figure={<Fifty />}
      >
        How I work, from a lifetime of making things.
      </Item>
      <Item
        name="Interviews and features"
        figure={
          <ul>
            {features.map(f => (
              <li key={f.href} className="border-t border-(--line) last:border-b">
                <a href={f.href} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3 py-4">
                  <span className="flex flex-1 flex-wrap items-baseline justify-between gap-x-8 gap-y-1">
                    <span className={listed}><span className={rowLink}>{f.title}</span></span>
                    <span className={small}>{f.sub}</span>
                  </span>
                  <Out size={16} className="text-muted-foreground transition-colors group-hover:text-foreground" />
                </a>
              </li>
            ))}
          </ul>
        }
      >
        Conversations about Design Studio and designing with AI.
      </Item>
    </div>
  );
}

export default function Home() {
  return (
    <Site in="home">
      <Hero />
      <Section part="work" title="Work" hatch="diagonal"><div className={`${wide} mt-(--under)`}><Career /></div></Section>
      <Section part="design-studio" title="Design Studio" hatch="dots"><Studio /></Section>
      <Section part="projects" title="Independent projects" hatch="grid">
        {/* Each project has its pictures, so they stand further apart than things in a part usually do. */}
        <div className="[--item:var(--apart)]">
          <Rua />
          <Room />
          <Patterns />
          <Mark />
        </div>
      </Section>
      <Section part="writing" title="Writing" hatch="ruled"><Writing /></Section>
      <Passage of="wings" />
    </Site>
  );
}

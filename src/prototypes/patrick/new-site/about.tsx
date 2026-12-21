/** @studio-id eetnt50c8jmcz957 */
import type { ReactNode } from 'react';
import { Gloss, Shot, Small } from '@/systems/uads/components/gloss';
import { PageTitle } from '@/systems/uads/components/page-title';
import { Prose } from '@/systems/uads/components/prose';
import { wide } from '@/systems/uads/components/section';
import { Signature } from '@/systems/uads/components/signature';
import { Break, Drawn, Yearbook } from './_components/letter';
import { Vane } from '@/systems/uads/components/ovid';
import { TheLine } from './_components/myth';
import { Site } from './_components/site';
import styles from './about.module.css';
import sublimeSite from './assets/sublime-site.jpg';
import studioHome from './hosted-media/ds-home.jpg';

// About, and Community inside it: a letter from him, in one column down the middle of the page, read straight through. Its moments
// are for beauty, not illustration: a feather's vane, close up, under the title; two small breaks where his story turns, the
// labyrinth where he's stuck one step from the making and the wings aloft once he's built his way into design; the line from Ovid,
// set large, which the newsletter is named for; and, to close, Daedalus leading the way out, as he hopes to for others. Behind it
// all, a quiet field of dots in the margins, fading out before the words, so the paper has some depth. What's behind a word (a
// place, a name, a page, his yearbook) opens from it, and nothing links away.

/** Words to be read, in the letter's one column. */
const Letter = ({ children }: { children: ReactNode }) => (
  <div className={`${wide} [&+&]:mt-[1.1em] text-[1.1875rem]`}>
    <Prose>{children}</Prose>
  </div>
);

export default function About() {
  return (
    <Site in="about">
      <div className="relative isolate">
      <i aria-hidden="true" className={styles.dots} />
      <div className={wide}>
        <PageTitle title="I’m a software designer who took the long road.">Before design I was a brand strategist and then a software engineer. These days, with AI, I get to use everything I’ve learned to create and build, and honestly, it’s energizing!</PageTitle>
      </div>
      <Vane />

      <Letter>
        <p>
          For a lot of my career, I felt like I had to{' '}
          <Gloss on="explain away my résumé">
            The longer version, wrong turns and all, is an essay of mine.
            <Small>“My pathless path into technology,” Unknown Arts</Small>
          </Gloss>
          . A philosophy degree, followed by stints in advertising, coding, and design doesn’t exactly make me look like a man with a plan (<em>and I wasn’t</em>). But in retrospect, I was building towards something. Whether I knew it or not, each intuitive turn built on the others and added up to more than the sum of their parts in the work I do now.
        </p>
        <p>I’ve always been equal parts logical and creative, and so finding a professional path that allowed me to express that range felt challenging.</p>
        <p>
          Coming out of <Gloss on="school">Davidson College, with time studying abroad in Spain and Chile.</Gloss>, my best guess was to do something in a “creative business”. This led me to advertising. I had no training or connections, so I{' '}
          <Gloss on="started a blog">A Tumblr, taking ad campaigns apart one at a time.</Gloss> breaking down ad campaigns and began{' '}
          <Gloss on="reaching out to anyone in the industry who might hear me out">Cold emails, mostly. More than 50 people heard me out.</Gloss>. That hustle got me into{' '}
          <Gloss on="Leo Burnett">Mostly on Esurance. At night it was improv, and then the musical improv conservatory at the Second City.</Gloss>, first as an intern and then as a junior strategist.
        </p>
        <p>I learned so much at Burnett, getting what I’d affectionately call a trial-by-fire Masters in brand and communications strategy. But there was a problem: I was always one step removed from the making. I’d do my research and hand off the strategy, and someone else would get to make the thing. Eventually I couldn’t ignore that I wanted to be the one doing the making.</p>
      </Letter>

      <Break of="labyrinth" />

      <Letter>
        <p>
          I started <Gloss on="teaching myself to code">It started with Codecademy, at a coffee shop in Chicago.</Gloss> on nights and weekends, and quickly got hooked. I quit advertising and moved to New York City for{' '}
          <Gloss on="one of General Assembly’s first coding bootcamps">The web development immersive, in 2013. Home was a sixth-floor walk-up on the Lower East Side.</Gloss>.
        </p>
        <p>
          After GA, I landed at <Gloss on="American Express">My title was Experience Technologist.</Gloss> as a developer on a design team full of smart folks who’d come in-house from great agencies like Frog. My job was to lead the prototyping process in code and ship UI for our multi-brand platform. Without really meaning to, I was learning design by osmosis, building the ideas of talented designers.
        </p>
        <p>
          A couple of years later, I moved to Los Angeles and contracted with a startup who had no designers. I was the developer who cared the most about how things looked and felt, so I started improving the designs myself. After some time doing double duty, I switched to design full-time, feeling like it was a better day-to-day fit for my interests. I’ve spent the decade since designing{' '}
          <Gloss on="technical software products">Tenable, then Signal Sciences (now part of Fastly), JupiterOne, and now Sublime Security.</Gloss>, mostly in cybersecurity, where knowing how software gets built has been a real advantage.
        </p>
      </Letter>

      <Break of="aloft" />

      <Letter>
        <p>
          Then AI entered the picture and reshuffled the deck. Designing and building are closer together than at any point in my career, and for the first time I get to use everything I picked up along the way. At{' '}
          <Gloss on="Sublime Security" wide>
            <Shot src={sublimeSite} alt="Sublime Security’s home page: agentic email security tailored to your organization" from="sublime.security" />
            Sublime makes agentic email security. I joined as its first individual contributor product designer.
          </Gloss>
          , I design the AI agents that help security teams triage emerging threats. When my team needed a better way to prototype, I built{' '}
          <Gloss on="Design Studio" wide>
            <Shot src={studioHome} alt="Design Studio’s home, with its prototypes and systems" from="Design Studio" />
            An open-source prototype sandbox for designers and product managers who build with agents.
          </Gloss>
          , now open source and used by practitioners around the world. And I write about all of it in my newsletter,{' '}
          <Gloss on="Unknown Arts">
            More than 7,700 people read it, and there are over 200 articles.
            <span className="mt-3 block border-t border-(--line) pt-3 font-serif italic">“You’re definitely in my top ~3 writers bucket right now.”</span>
            <Small>Michael Riddering, Dive Club</Small>
          </Gloss>
          . Design, code, and writing all coming together in a way I never could have anticipated.
        </p>
        <p>
          True to my philosophy roots, my newsletter’s name comes from{' '}
          <Gloss on={<>a line in Ovid’s <em>Metamorphoses</em></>} wide side="bottom">
            <Yearbook />
            I first came across it as a teenager, and liked it so much I put it in my high school yearbook. It shared a half page with Nas’s “The World Is Yours” and NASA’s Earthrise, from Apollo 8 in 1968. Classics, pop culture and science.
          </Gloss>{' '}
          that also serves as the epigraph to James Joyce’s novel,{' '}
          <Gloss on={<em>A Portrait of the Artist as a Young Man</em>}>Joyce opens it with the line: a young man becoming a new version of himself, phase by phase.</Gloss>:
        </p>
      </Letter>

      <TheLine />

      <Letter>
        <p>Ovid wrote this about the inventor, Daedalus. Trapped in the labyrinth with no way out, he takes everything he knows and builds wings. Every time I’ve felt stuck, I’ve done a smaller version of the same: learned a new craft and built my way out.</p>
        <p>Right now it feels like AI has put our whole industry in a new labyrinth, demanding that we tap into our creativity, openness, and resourcefulness to find new paths forward.</p>
        <p>While I don’t pretend to know what’s next, I hope that by sharing my experience I can guide others as they find their own ways to move ahead.</p>
        <p>If you’d like to join me on the journey, I’d love to hear from you.</p>
        <div className="pt-3">
          <Signature />
        </div>
      </Letter>

      <Drawn of="together" />
      </div>
    </Site>
  );
}

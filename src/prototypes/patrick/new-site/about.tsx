/** @studio-id eetnt50c8jmcz957 */
import type { ReactNode } from 'react';
import { Gloss, Prints, Shot, Small } from '@/systems/paper/components/gloss';
import { PageTitle } from '@/systems/paper/components/page-title';
import { Prose } from '@/systems/paper/components/prose';
import { wide } from '@/systems/paper/components/section';
import { Signature } from '@/systems/paper/components/signature';
import { Break, Drawn, Yearbook } from './_components/letter';
import { Vane } from '@/systems/paper/components/ovid';
import { Heat, TheLine } from './_components/myth';
import { Site } from './_components/site';
import styles from './about.module.css';
import sublimeSite from './assets/sublime-site.jpg';
import backyard from './assets/photos/backyard-host.jpg';
import dinner from './assets/photos/dinner.jpg';
import evening from './assets/photos/night-gathering.jpg';
import park from './assets/photos/park-group-selfie.jpg';
import patio from './assets/photos/patio-selfie.jpg';
import studioHome from './hosted-media/ds-home.jpg';

// About, and Community inside it: a letter from him, in one column down the middle of the page, read straight through. Its moments
// are for beauty, not illustration: a feather's vane, close up, under the title; the line from Ovid, set large;
// the labyrinth, small, where he's stuck, and the wings aloft where he gets out; a warmth around the paragraph about the sun; and, to close, the Maeander: his career's long way through Home's plan, and the wings out of it. Behind it all, a quiet field of dots in the
// margins, fading out before the words, so the paper has some depth. What's behind a word (a place, a name, a page, the photos) opens from it, and nothing links away.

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
        <PageTitle title="I’m a product designer who took the long way here.">Before design I was a brand strategist and then a software engineer. These days I get to use all of it, and honestly, it’s the most fun I’ve ever had at work.</PageTitle>
      </div>
      <Vane />

      <Letter>
        <p>
          It took me a long time to see it that way. For most of my career, my résumé felt like{' '}
          <Gloss on="something I had to explain">
            The longer version, wrong turns and all, is an essay of mine.
            <Small>“My pathless path into technology,” Unknown Arts</Small>
          </Gloss>
          .
        </p>
        <p>
          I grew up in a <Gloss on="small town in central Pennsylvania">Hollidaysburg. Yes, it’s real.</Gloss>, <Gloss on="singing in choirs and doing musicals">Piano lessons as a little kid, then a cappella in high school and in college.</Gloss>. <Gloss on="In college">Davidson College, with time studying abroad in Spain and Chile.</Gloss> I kept performing and majored in political science, which mostly meant reading political philosophy in the library. I loved it. I also had no idea what I was supposed to do with it.
        </p>
        <p>
          I knew I wanted something creative and something in business, so I guessed advertising. With zero experience, I cold-emailed my way into conversations with more than 50 people and <Gloss on="started a blog">A Tumblr, taking ad campaigns apart one at a time.</Gloss> breaking down ad campaigns as a makeshift portfolio. It got me into <Gloss on="Leo Burnett">Mostly on Esurance. At night it was improv, and then the musical improv conservatory at the Second City.</Gloss>, first as an intern and then as a junior strategist.
        </p>
        <p>I learned a ton there. But I was always one step removed from the making. I’d hand off the strategy, and the creative team would go make the thing. Eventually I couldn’t ignore that I wanted to be the one making it.</p>
      </Letter>

      <Break of="lost" />

      <Letter>
        <p>
          So I started <Gloss on="teaching myself to code at a coffee shop in Chicago">It started with Codecademy.</Gloss>, and a few weeks in I was hooked. In 2013 I moved to New York for{' '}
          <Gloss on="one of the first coding bootcamps">General Assembly’s web development immersive. Home was a sixth-floor walk-up on the Lower East Side.</Gloss> and lived, breathed and dreamed code.
        </p>
        <p>
          That led me to <Gloss on="American Express">My title was Experience Technologist, and I led prototyping in code.</Gloss>, where I was a developer on a design team full of people who’d come from agencies like Frog. My job was to build their ideas in code. Without really meaning to, I was learning design by osmosis.
        </p>
        <p>
          A couple of years later, at a small startup with no designers, I was the developer who cared most about how things looked and felt. When the founders gave me the choice, I switched to design full time. I’ve spent the decade since{' '}
          <Gloss on="designing technical products">Tenable, then Signal Sciences (now part of Fastly), JupiterOne, and now Sublime Security.</Gloss>, mostly in cybersecurity, where knowing how software actually gets built has been a real advantage.
        </p>
        <p>
          I first came across this line from Ovid’s <em>Metamorphoses</em> as a teenager. I liked it so much I put it in my{' '}
          <Gloss on="high school yearbook" wide side="bottom">
            <Yearbook />
            It shared a half page with Nas’s “The World Is Yours” and NASA’s Earthrise, from Apollo 8 in 1968. Classics, pop culture and science.
          </Gloss>
          .
        </p>
      </Letter>

      <TheLine
        note={
          <Gloss on="and the epigraph of Joyce’s first novel" side="bottom">
            James Joyce opens <em>A Portrait of the Artist as a Young Man</em> with it: a young man becoming a new version of himself, phase by phase.
          </Gloss>
        }
      />

      <Letter>
        <p>It’s about Daedalus, the inventor, trapped in a labyrinth with his son Icarus. There’s no way out, so he invents one. He takes everything he knows and builds wings.</p>
        <p>It’s still how I make sense of my own path. Every time I felt stuck, the way out looked the same. Learn a new craft, and build my way through.</p>
      </Letter>

      <Break of="aloft" />

      <Letter>
        <p>Now the whole industry is in the labyrinth. AI has changed how we design and build software more in the last couple of years than in my entire career, and a lot of what we thought we knew is up for grabs.</p>
        <p>
          For me, it’s been a homecoming. I’m building again, and for the first time the strategist, the engineer and the designer all get to work on the same thing. At{' '}
          <Gloss on="Sublime Security" wide>
            <Shot src={sublimeSite} alt="Sublime Security’s home page: agentic email security tailored to your organization" from="sublime.security" />
            Sublime makes agentic email security. I joined as its first individual contributor product designer.
          </Gloss>
          , I design the AI agents that help security teams triage threats and write new detections. When my team needed a better way to prototype, I built{' '}
          <Gloss on="Design Studio" wide>
            <Shot src={studioHome} alt="Design Studio’s home, with its prototypes and systems" from="Design Studio" />
            An open-source prototype sandbox for designers and product managers who build with agents.
          </Gloss>
          , and it’s now open source. And I write about all of it in{' '}
          <Gloss on="Unknown Arts">
            More than 7,700 people read it, and there are over 200 articles.
            <span className="mt-3 block border-t border-(--line) pt-3 font-serif italic">“You’re definitely in my top ~3 writers bucket right now.”</span>
            <Small>Michael Riddering, Dive Club</Small>
          </Gloss>
          , the newsletter I named after that line from Ovid.
        </p>
        <p className="relative">
          <Heat />
          The story has a darker ending, of course. Icarus flies too close to the sun. I’ve had a few of those moments myself. These days I’m still ambitious, just more careful with the wax.
        </p>
      </Letter>

      <Letter>
        <p>
          And nobody gets out of a labyrinth alone. Some of my favorite moments happen in small rooms, at{' '}
          <Gloss on="gatherings I host" wide>
            <Prints
              of={[
                { src: backyard, alt: 'A circle of chairs in a backyard, people talking' },
                { src: evening, alt: 'An evening gathering under string lights' },
              ]}
            />
          </Gloss>{' '}
          and{' '}
          <Gloss on="events I show up for" wide>
            <Prints
              of={[
                { src: park, alt: 'A group selfie at a picnic in a park' },
                { src: dinner, alt: 'Patrick smiling at an outdoor dinner' },
                { src: patio, alt: 'A small group around a patio table' },
              ]}
            />
          </Gloss>
          , talking shop with people who make things.
        </p>
        <p>If you’re finding your own way through this moment, I’d love to hear from you.</p>
        <div className="pt-3">
          <Signature />
        </div>
      </Letter>

      <Drawn of="meander" />
      </div>
    </Site>
  );
}

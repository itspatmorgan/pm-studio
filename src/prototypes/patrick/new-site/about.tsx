/** @studio-id eetnt50c8jmcz957 */
import { Link } from '@module/prototypes';
import { PageTitle } from '@/systems/paper/components/page-title';
import { wide } from '@/systems/paper/components/section';
import { Signature } from '@/systems/paper/components/signature';
import { social } from '@/systems/paper/components/site-shell';
import { caption } from '@/systems/paper/components/type';
import { Gloss, Prints, Small } from '@/systems/paper/components/gloss';
import { Beat, Drawn, Line, Roles, Yearbook } from './_components/letter';
import { Site } from './_components/site';
import { Thread } from './_components/thread';
import backyard from './assets/photos/backyard-host.jpg';
import dinner from './assets/photos/dinner.jpg';
import evening from './assets/photos/night-gathering.jpg';
import park from './assets/photos/park-group-selfie.jpg';
import patio from './assets/photos/patio-selfie.jpg';

// About, and Community inside it: a letter from him, signed. It reads straight through, like an article, and plays like a script. The
// words tell his path in his order. Daedalus's is told beside them in the margin, a drawing for each turn, on a thread let out from the
// labyrinth as the page is read. The two meet at the line he put in his yearbook, where a feather is taken apart into a plan, and at the
// end the thread is let go and the wings fly. What's behind a word (a place, a name, the photos) opens from it, for whoever wants it.

const PATHLESS = 'https://www.unknownarts.com/p/my-pathless-path-into-technology';
const PORTRAIT = 'https://en.wikipedia.org/wiki/A_Portrait_of_the_Artist_as_a_Young_Man';
const out = { target: '_blank', rel: 'noopener noreferrer' } as const;
const quiet = 'underline decoration-current/40 underline-offset-4 hover:decoration-current';

export default function About() {
  return (
    <Site in="about">
      <div className={wide}>
        <PageTitle title={<Roles />}>These days I’m some mix of all three, and honestly, it’s the most fun I’ve ever had at work.</PageTitle>
      </div>

      <Thread>
        <Drawn of="lost" knot="door" />

        <Beat>
          <p>
            It took me a long time to see it that way. For most of my career, my résumé felt like{' '}
            <Gloss on="something I had to explain">
              The longer version, wrong turns and all, is in Unknown Arts.
              <Small>
                <a href={PATHLESS} {...out} className={quiet}>
                  My pathless path into technology
                </a>
              </Small>
            </Gloss>
            .
          </p>
        </Beat>

        <Beat of="breeze">
          <p>
            I grew up in a <Gloss on="small town in central Pennsylvania">Hollidaysburg. Yes, it’s real.</Gloss>, <Gloss on="singing in choirs and doing musicals">Piano lessons as a little kid, then a cappella in high school and in college.</Gloss>. <Gloss on="In college">Davidson College, with time studying abroad in Spain and Chile.</Gloss> I kept performing and majored in political science, which mostly meant reading political philosophy in the library. I loved it. I also had no idea what I was supposed to do with it.
          </p>
        </Beat>

        <Beat of="plan">
          <p>
            I knew I wanted something creative and something in business, so I guessed advertising. With zero experience, I cold-emailed my way into conversations with more than 50 people and <Gloss on="started a blog">A Tumblr, taking ad campaigns apart one at a time.</Gloss> breaking down ad campaigns as a makeshift portfolio. It got me into <Gloss on="Leo Burnett">Mostly on Esurance. At night it was improv, and then the musical improv conservatory at the Second City.</Gloss>, first as an intern and then as a junior strategist.
          </p>
          <p>I learned a ton there. But I was always one step removed from the making. I’d hand off the strategy, and the creative team would go make the thing. Eventually I couldn’t ignore that I wanted to be the one making it.</p>
        </Beat>

        <Beat of="row">
          <p>
            So I started <Gloss on="teaching myself to code at a coffee shop in Chicago">It started with Codecademy.</Gloss>, and a few weeks in I was hooked. In 2013 I moved to New York for{' '}
            <Gloss on="one of the first coding bootcamps">General Assembly’s web development immersive. Home was a sixth-floor walk-up on the Lower East Side.</Gloss> and lived, breathed and dreamed code.
          </p>
          <p>
            That led me to <Gloss on="American Express">My title was Experience Technologist, and I led prototyping in code.</Gloss>, where I was a developer on a design team full of people who’d come from agencies like Frog. My job was to build their ideas in code. Without really meaning to, I was learning design by osmosis.
          </p>
        </Beat>

        <Beat of="binding">
          <p>
            A couple of years later, at a small startup with no designers, I was the developer who cared most about how things looked and felt. When the founders gave me the choice, I switched to design full time. I’ve spent the decade since{' '}
            <Link to="work" className={quiet}>
              designing technical products
            </Link>
            , mostly in cybersecurity, where knowing how software actually gets built has been a real advantage.
          </p>
          <p>
            I first came across this line from Ovid’s <em>Metamorphoses</em> as a teenager. I liked it so much I put it in my{' '}
            <Gloss on="high school yearbook" wide side="bottom">
              <Yearbook />
              It shared a half page with Nas’s “The World Is Yours” and NASA’s Earthrise, from Apollo 8 in 1968. Classics, pop culture and science.
            </Gloss>
            .
          </p>
        </Beat>

        <Line
          note={
            <Gloss on="and the first words of a novel" side="bottom">
              The same line opens a novel about a young man becoming a new version of himself, phase by phase.
              <Small>
                <a href={PORTRAIT} {...out} className={quiet}>
                  The novel
                </a>
              </Small>
            </Gloss>
          }
        />

        <Beat>
          <p>It’s about Daedalus, the inventor, trapped in a labyrinth with his son Icarus. There’s no way out, so he invents one. He takes everything he knows and builds wings.</p>
          <p>It’s still how I make sense of my own path. Every time I felt stuck, the way out looked the same. Learn a new craft, and build my way through.</p>
        </Beat>

        <Beat of="aloft">
          <p>Now the whole industry is in the labyrinth. AI has changed how we design and build software more in the last couple of years than in my entire career, and a lot of what we thought we knew is up for grabs.</p>
          <p>
            For me, it’s been a homecoming. I’m building again, and for the first time the strategist, the engineer and the designer all get to work on the same thing. At{' '}
            <Link to="case-studies/sublime-agents" className={quiet}>
              Sublime Security
            </Link>
            , I design the AI agents that help security teams triage threats and write new detections. When my team needed a better way to prototype, I built{' '}
            <Link to="design-studio" className={quiet}>
              Design Studio
            </Link>
            , and it’s now open source. And I write about all of it in{' '}
            <Gloss on="Unknown Arts">
              More than 7,700 people read it, and there are over 200 articles.
              <span className="mt-3 block border-t border-(--line) pt-3 font-serif italic">“You’re definitely in my top ~3 writers bucket right now.”</span>
              <Small>
                Michael Riddering, Dive Club ·{' '}
                <a href={social.newsletter} {...out} className={quiet}>
                  Read it
                </a>
              </Small>
            </Gloss>
            , the newsletter I named after that line from Ovid.
          </p>
        </Beat>

        <Beat of="course">
          <p>The story has a darker ending, of course. Icarus flies too close to the sun. I’ve had a few of those moments myself. These days I’m still ambitious, just more careful with the wax.</p>
        </Beat>

        <Beat of="together">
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
        </Beat>

        <Drawn of="away" knot="last" />
      </Thread>

      <Beat>
        <p>
          If you’re finding your own way through this moment, <a href="mailto:pm@itspatmorgan.com">I’d love to hear from you</a>.
        </p>
        <div className="pt-2">
          <Signature />
          <p lang="la" className={`${caption} mt-4`}>
            Et ignotas animum dimittit in artes.
          </p>
        </div>
      </Beat>
    </Site>
  );
}

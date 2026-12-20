/** @studio-id eetnt50c8jmcz957 */
import { Link } from '@module/prototypes';
import { PageTitle } from '@/systems/paper/components/page-title';
import { wide } from '@/systems/paper/components/section';
import { Signature } from '@/systems/paper/components/signature';
import { social } from '@/systems/paper/components/site-shell';
import { caption } from '@/systems/paper/components/type';
import { Drawn, KindWords, Line, Notes, Photos, Roles, Said, Words, type KindWord } from './_components/letter';
import { Site } from './_components/site';
import backyard from './assets/photos/backyard-host.jpg';
import evening from './assets/photos/night-gathering.jpg';
import park from './assets/photos/park-group-selfie.jpg';
import patio from './assets/photos/patio-selfie.jpg';

// About, and Community inside it: a letter from him, signed. It reads like an article and plays like a script. The words tell his path in
// his order, and the drawings tell Daedalus's in Ovid's, a step of making the wings after each turn he took, until the two meet at the line
// he put in his yearbook. From there the drawings fly. The notes in the margin are the detail the words leave out.

const PATHLESS = 'https://www.unknownarts.com/p/my-pathless-path-into-technology';
const PORTRAIT = 'https://en.wikipedia.org/wiki/A_Portrait_of_the_Artist_as_a_Young_Man';
const out = { target: '_blank', rel: 'noopener noreferrer' } as const;

// From the community page of the live site, the six it features.
const kind: KindWord[] = [
  { name: 'David Hoang', role: 'VP Design at Atlassian', quote: 'I’ve really enjoyed the value and energy [Patrick] brings to Design Twitter. I’ve learned so much!' },
  { name: 'Michael Riddering', role: 'Founder of Dive Club', quote: 'You’re definitely in my top ~3 writers bucket right now. Genuinely look forward to everything you post and the quality is consistently top-notch.' },
  { name: 'Joshua Newton', role: 'Product Design at Microsoft AI', quote: 'His honest and transparent style makes him one of a kind.' },
  { name: 'Grace Ling', role: 'Founder of Design Buddies', quote: 'Practical insights to help you level up your design career!' },
  { name: 'Ben Strak', role: 'Design at Monzo', quote: 'I love the combination of personal stories and practical resources Patrick shares, something new and interesting every week—highly recommended!' },
  { name: 'Nate Kadlac', role: 'Founder of Approachable Design', quote: 'I appreciate Patrick’s fresh perspective on how to view design, both through the craft as well as through mindful principles.' },
];

export default function About() {
  return (
    <Site in="about">
      <div className={wide}>
        <PageTitle title={<Roles />}>These days I’m some mix of all three, and honestly, it’s the most fun I’ve ever had at work.</PageTitle>
      </div>

      <Drawn of="lost" />
      <Words>
        <p>It took me a long time to see it that way. For most of my career, my résumé felt like something I had to explain.</p>
      </Words>

      <Drawn of="breeze" />
      <Words>
        <Said
          note={
            <Notes>
              <span>Hollidaysburg, Pennsylvania. Yes, it’s real.</span>
              <span>Piano lessons as a little kid, then a cappella in high school and at Davidson College.</span>
              <span>In college I studied abroad in Spain and Chile.</span>
            </Notes>
          }
        >
          I grew up in a small town in central Pennsylvania, singing in choirs and doing musicals. In college I kept performing and majored in political science, which mostly meant reading political philosophy in the library. I loved it. I also had no idea what I was supposed to do with it.
        </Said>
      </Words>

      <Drawn of="plan" />
      <Words>
        <Said note="The makeshift portfolio was a Tumblr blog breaking down ad campaigns.">
          I knew I wanted something creative and something in business, so I guessed advertising. With zero experience, I cold-emailed my way into conversations with more than 50 people and started a blog breaking down ad campaigns as a makeshift portfolio. It got me into Leo Burnett, first as an intern and then as a junior strategist.
        </Said>
        <Said
          note={
            <Notes>
              <span>Mostly on Esurance. At night it was improv, and then the musical improv conservatory at the Second City.</span>
              <a href={PATHLESS} {...out} className="underline decoration-current/40 underline-offset-4">The longer story, in Unknown Arts</a>
            </Notes>
          }
        >
          I learned a ton there. But I was always one step removed from the making. I’d hand off the strategy, and the creative team would go make the thing. Eventually I couldn’t ignore that I wanted to be the one making it.
        </Said>
      </Words>

      <Drawn of="row" />
      <Words>
        <Said note="It started with Codecademy at a coffee shop. The bootcamp was General Assembly’s web development immersive, and home was a sixth-floor walk-up on the Lower East Side.">
          So I started teaching myself to code at a coffee shop in Chicago, and a few weeks in I was hooked. In 2013 I moved to New York for one of the first coding bootcamps and lived, breathed and dreamed code.
        </Said>
        <Said note="My title was Experience Technologist, and I led prototyping in code.">
          That led me to American Express, where I was a developer on a design team full of people who’d come from agencies like Frog. My job was to build their ideas in code. Without really meaning to, I was learning design by osmosis.
        </Said>
      </Words>

      <Drawn of="binding" />
      <Words>
        <p>
          A couple of years later, at a small startup with no designers, I was the developer who cared most about how things looked and felt. When the founders gave me the choice, I switched to design full time. I’ve spent the decade since <Link to="work">designing technical products</Link>, mostly in cybersecurity, where knowing how software actually gets built has been a real advantage.
        </p>
        <Said note="It shared a half page with Nas’s “The World Is Yours” and NASA’s Earthrise, from Apollo 8 in 1968. Classics, pop culture and science.">
          I first came across this line from Ovid’s <em>Metamorphoses</em> as a teenager. I liked it so much I put it in my high school yearbook.
        </Said>
      </Words>

      <Line />
      <Words>
        <p>It’s about Daedalus, the inventor, trapped in a labyrinth with his son Icarus. There’s no way out, so he invents one. He takes everything he knows and builds wings.</p>
        <Said
          note={
            <>
              The same line opens{' '}
              <a href={PORTRAIT} {...out} className="underline decoration-current/40 underline-offset-4">
                a novel
              </a>{' '}
              about a young man who becomes a new version of himself, phase by phase.
            </>
          }
        >
          It’s still how I make sense of my own path. Every time I felt stuck, the way out looked the same. Learn a new craft, and build my way through.
        </Said>
      </Words>

      <Drawn of="poised" />
      <Words>
        <p>Now the whole industry is in the labyrinth. AI has changed how we design and build software more in the last couple of years than in my entire career, and a lot of what we thought we knew is up for grabs.</p>
        <Said note="More than 7,700 people read it, and there are over 200 articles.">
          For me, it’s been a homecoming. I’m building again, and for the first time the strategist, the engineer and the designer all get to work on the same thing. At <Link to="case-studies/sublime-agents">Sublime Security</Link>, I design the AI agents that help security teams triage threats and write new detections. When my team needed a better way to prototype, I built <Link to="design-studio">Design Studio</Link>, and it’s now open source. And I write about all of it in{' '}
          <a href={social.newsletter} {...out}>
            Unknown Arts
          </a>
          , the newsletter I named after that line from Ovid.
        </Said>
      </Words>

      <Drawn of="course" />
      <Words>
        <p>The story has a darker ending, of course. Icarus flies too close to the sun. I’ve had a few of those moments myself. These days I’m still ambitious, just more careful with the wax.</p>
      </Words>

      <Drawn of="together" />
      <Words>
        <p>And nobody gets out of a labyrinth alone. Some of my favorite moments happen in small rooms, at gatherings I host and events I show up for, talking shop with people who make things.</p>
      </Words>
      <div className={`${wide} mt-(--item) space-y-3 md:space-y-5`}>
        <Photos of={[{ src: backyard, alt: 'A circle of chairs in a backyard, at a gathering of people who make things', shape: 3 / 2 }, { src: evening, alt: 'An evening gathering, people talking in small groups', shape: 4 / 3 }]} />
        <Photos of={[{ src: park, alt: 'A group selfie at a picnic in a park', shape: 4 / 3 }, { src: patio, alt: 'A small gathering around a patio table', shape: 3 / 2 }]} />
      </div>
      <div className={`${wide} mt-(--item)`}>
        <KindWords of={kind} />
      </div>

      <Drawn of="away" />
      <Words>
        <p>
          If you’re finding your own way through this moment, <a href="mailto:pm@itspatmorgan.com">I’d love to hear from you</a>.
        </p>
        <div className="pt-2">
          <Signature />
          <p lang="la" className={`${caption} mt-4`}>
            Et ignotas animum dimittit in artes.
          </p>
        </div>
      </Words>
    </Site>
  );
}

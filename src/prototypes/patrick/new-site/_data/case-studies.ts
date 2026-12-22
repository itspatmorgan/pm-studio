import designStudio from '../assets/design-studio.svg';
import jupiterone from '../assets/jupiterone.svg';
import signalSciences from '../assets/signal-sciences.svg';
import sublime from '../assets/sublime.svg';

/** The case studies' words, exactly as itspatmorgan.com publishes them. */
export const caseStudies = {
  'sublime-agents': {
    title: 'Giving a security agent the right amount of control',
    caseStudy: {
      company: {
        name: 'Sublime Security',
        logo: sublime,
      },
      subline: 'I lead design for ADÉ, Sublime’s agent that writes detection rules to address missed threats.',
      brief: {
        when: '2025 to now',
        role: 'Staff Product Designer',
        team: '1 PM, engineers, 2 designers',
        outcome: 'New rule in under 2 hours, not days',
      },
      /** What the first two slides say: the project's card, then the product at work. */
      opening: { title: 'An agent that closes the gap a missed threat leaves', line: 'When a threat slips past, ADÉ writes the rule that catches it next time.' },
      hero: { title: 'What it hands a team: a rule, ready to review', line: 'The rule in plain words, the code behind it, and how it scored on real email.' },
      slides: {
        problem: {
          title: 'Before, each missed threat waited on an engineer',
          line: 'Someone wrote and tested each rule by hand, so a fix took days or weeks.',
        },
        bet: {
          title: 'So we bet on rules people can read, not a black box',
          line: 'Other vendors update a central model. ADÉ writes a rule each team can read, edit and turn off.',
        },
        handoff: {
          title: 'It starts where the team already finds the threat',
          line: 'One click beside the verdict starts a job, and its page shows each step ADÉ takes.',
        },
        evidence: {
          title: 'Every rule proves itself before it goes live',
          line: 'ADÉ replays 14 days of email and shows what the rule catches and what it would wrongly block.',
        },
        limits: {
          title: 'Each team decides how much ADÉ does on its own',
          line: 'A team sets when ADÉ starts a job and the score a rule needs to go live.',
        },
        outcome: {
          title: 'New customers were querying on day one',
          line: 'Their first query took 1 day, not 21.',
        },
      },
    },
  },
  'query-language': {
    title: 'Making a complex query language approachable',
    caseStudy: {
      company: {
        name: 'JupiterOne',
        logo: jupiterone,
      },
      subline: 'I designed a visual query builder that taught J1QL as customers used it.',
      brief: {
        when: '2022, pre-ChatGPT',
        role: 'Lead Product Designer',
        team: 'Designer + engineer, 3 months',
        outcome: 'First query in 1 day, not 21',
      },
      /** What the first two slides say: the project's card, then the product at work. */
      opening: { title: 'Every question meant learning a query language', line: 'At JupiterOne, asking about your security meant writing J1QL, a language new customers didn’t know.' },
      hero: { title: 'Build a query by choosing, and learn the language as you go', line: 'Each choice writes a piece of J1QL, and the code is one switch away.' },
      slides: {
        problem: {
          title: 'Before, there was a blank box and no guidance',
          line: 'New customers didn’t know what to ask in J1QL, a proprietary graph query language, or how.',
        },
        insight: {
          title: 'I bet the language was worth teaching, not hiding',
          line: 'It was simple at its core, and getting the most from the platform meant learning it.',
        },
        explore: {
          title: 'First, I showed people what they could ask',
          line: 'With our security team and customers, I organized hundreds of cyber asset types into categories anyone could browse.',
        },
        filtering: {
          title: 'Then, how to ask for it',
          line: 'They built the query visually, and every control mapped to a piece of the language.',
        },
        relationships: {
          title: 'Then I pushed toward full parity with the language',
          line: 'Even direction, << or >> in a query, became a control people could see and switch.',
        },
        outcome: {
          title: 'Extending the platform beat building a new product',
          line: 'It became a repeatable kit pattern. More kits were underway when the company was acquired and the work paused.',
        },
        today: {
          title: 'Today, I’d start with natural language',
          line: 'I’d let people ask in plain language, translate it into a query, and teach the language through that translation.',
        },
      },
    },
  },
  expansion: {
    title: 'Expanding a security platform for a new use case',
    caseStudy: {
      company: {
        name: 'Signal Sciences',
        logo: signalSciences,
      },
      subline: 'I shaped how we brought a new SKU to market: better for customers and simpler to deliver.',
      brief: {
        when: '2019',
        role: 'Senior Product Designer',
        team: 'Product pod, about 3 months',
        outcome: 'A repeatable kit pattern',
      },
      /** What the first two slides say: the project's card, then the product at work. */
      opening: { title: 'Customers wanted bot defense. We already had the pieces.', line: 'This is how we turned that into something to sell, without building a new product.' },
      hero: { title: 'Bot defense, built from the platform’s own parts', line: 'Bot traffic tagged by type, with the same Signals and rules as the rest of the platform.' },
      /** What the first two slides say: the project's card, then the product at work. */
      opening: { title: 'Sublime’s product team needed one place to prototype with AI', line: 'So I built Design Studio, where people and coding agents design with the product’s real parts.' },
      hero: { title: 'A prototype in it, made from Sublime’s own product', line: 'Real components and rules, so a design looks like the product it will become.' },
      slides: {
        problem: {
          title: 'Customers were bending the firewall to fight bots',
          line: 'They wrote their own Signals to tag bot traffic, stretching the firewall beyond its original focus.',
        },
        bet: {
          title: 'AI prototypes were isolated, and product code too heavy',
          line: 'Design Studio is the middle ground: the product’s real components, in a repo of its own, so trying ideas stays fast.',
        },
        mapping: {
          title: 'First, I mapped where Signals and rules act on a request',
          line: 'With our tech lead, I diagrammed the agent so the team could align before building the content.',
        },
        response: {
          title: 'Then I paired ready‑made detection with automatic response',
          line: 'Templated Signals tagged common bots, and rules blocked them without customers writing their own.',
        },
        monitoring: {
          title: 'And I made it easy to see the defense working',
          line: 'Ready‑made dashboards tracked bot activity before and after rules took effect.',
        },
        outcome: {
          title: 'Extending the platform beat rebuilding it',
          line: 'More kits were underway when the company was acquired and the work paused.',
        },
      },
    },
  },
  'design-studio': {
    title: 'Building a design environment for people and agents',
    caseStudy: {
      company: {
        name: 'Design Studio',
        logo: designStudio,
      },
      subline: 'An AI prototype sandbox I built for Sublime’s product team, then rebuilt as open source.',
      brief: {
        when: '2026 to now',
        role: 'Sole designer and builder',
        team: 'About 12 at Sublime',
        outcome: 'Adopted team-wide',
      },
      slides: {
        bet: {
          title: 'AI prototypes were isolated, and product code too heavy',
          line: 'Design Studio is the middle ground. It uses the product’s real components and rules, so designs look real, but lives in its own repo, so trying ideas stays fast.',
        },
        adoption: {
          title: 'Now the whole product team designs in one place',
          line: 'About a dozen people have made hundreds of prototypes, with more each week.',
        },
        agents: {
          title: 'Agents work from context and skills designed for the team',
          line: 'People build by asking coding agents, guided by the team’s rules, context and skills.',
        },
        scope: {
          title: 'And no one can break anyone else’s work',
          line: 'Design Studio knows who owns what. Changes in your own scope approve themselves; anything shared gets a review.',
        },
        handoff: {
          title: 'Engineering builds from the prototype itself',
          line: 'The prototype’s folder is the handoff: its screens, its canvas and the notes that explain them.',
        },
        press: {
          title: 'Designers outside Sublime wanted one too',
          line: 'A podcast interview, a live lesson and a launch post brought Design Studio to a wider audience.',
        },
        rebuild: {
          title: 'Designers outside Sublime wanted one too, so I made it open source',
          line: 'After a podcast interview, a live lesson and a launch post, I rebuilt it from scratch so any team can run its own.',
        },
        lesson: {
          title: 'From one folder to the whole team, and beyond',
          line: 'I built Design Studio for myself first. Then others started asking for it, so I kept building.',
        },
      },
    },
  },
};

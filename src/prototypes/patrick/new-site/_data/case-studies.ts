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
      slides: {
        problem: {
          title: 'Each missed threat needed a new rule',
          line: 'An engineer wrote and tested each rule by hand, so a fix took days or weeks.',
        },
        bet: {
          title: 'The agent writes rules that people can read and change',
          line: 'Other vendors update a central model. ADÉ writes a rule each team can read, edit and turn off.',
        },
        handoff: {
          title: 'The agent starts where the team finds the threat',
          line: 'One click beside the verdict starts a job, and the job page shows each step ADÉ does.',
        },
        evidence: {
          title: 'Each rule shows what it would catch before it goes live',
          line: 'ADÉ runs each rule on the last 14 days of email and shows what it catches and wrongly blocks.',
        },
        limits: {
          title: 'Each team decides how much the agent does alone',
          line: 'A team sets when ADÉ starts a job and the test score a rule needs to go live.',
        },
        outcome: {
          title: 'Missed threats now get a rule in under 2 hours',
          line: 'A fix that took an engineer days or weeks now arrives as a rule ready to accept.',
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
      slides: {
        problem: {
          title: 'A blank box. No guidance.',
          line: 'Every question had to be written in J1QL, a proprietary graph query language. New customers didn’t know what to ask, or how.',
        },
        insight: {
          title: 'I bet the language was worth teaching',
          line: 'The language was feature-rich but simple at its core. Getting the most out of the platform meant learning it.',
        },
        explore: {
          title: 'First, I showed people what they could ask',
          line: 'With our security team and customers, I organized hundreds of cyber asset types into categories anyone could browse.',
        },
        filtering: {
          title: 'Then, I showed them how to ask for it',
          line: 'They built the query visually, and every control mapped to a piece of the language.',
        },
        relationships: {
          title: 'And I pushed toward full parity with the language',
          line: 'Even direction, written as << or >> in a query, became a control people could see and switch.',
        },
        outcome: {
          title: 'New customers were querying on day one',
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
      slides: {
        problem: {
          title: 'Customers were bending the firewall to fight bots',
          line: 'They wrote their own Signals to tag bot traffic, stretching the firewall beyond its original focus.',
        },
        bet: {
          title: 'The expected answer was a separate bot product. I bet on the platform.',
          line: 'A dozen customer interviews showed we already had the pieces. Customers needed them connected.',
        },
        mapping: {
          title: 'I mapped where Signals and rules could act on a request',
          line: 'With our tech lead, I diagrammed the agent so the team could align before building the content.',
        },
        response: {
          title: 'I paired ready‑made detection with automatic response',
          line: 'Templated Signals tagged common bots, and rules blocked them without customers writing their own.',
        },
        monitoring: {
          title: 'I made it easy to see the defense working',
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
      subline: 'Design Studio is an AI prototype sandbox for designers and product managers who build. I built it on my own for Sublime’s product team, then rebuilt it as open source.',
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
          title: 'The whole product team designs in one place',
          line: 'About a dozen people have made hundreds of prototypes, with several more each week.',
        },
        agents: {
          title: 'Agents work from context and skills designed for the team',
          line: 'People build by asking coding agents. A deliberate suite of rules, product context and skills shapes what each agent knows and does.',
        },
        scope: {
          title: 'No one can break anyone else’s work',
          line: 'A deliberate scoping system knows who each contributor is and what they own. Changes in their scope approve themselves; anything shared gets a review.',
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
          title: 'Open source, so anyone can make their own',
          line: 'I rebuilt Design Studio from scratch for the design community, so any team can run one of its own.',
        },
        lesson: {
          title: 'From one folder to the whole team, and beyond',
          line: 'I built Design Studio for myself first. Then others started asking for it, so I kept building.',
        },
      },
    },
  },
};

import designStudio from '../assets/design-studio.svg';
import jupiterone from '../assets/jupiterone.svg';
import signalSciences from '../assets/signal-sciences.svg';
import sublime from '../assets/sublime.svg';

/** The case studies' words, exactly as itspatmorgan.com publishes them. A case study's slides show in the order they're written here. */
export const caseStudies = {
  'sublime-agents': {
    title: 'Giving a security agent the right amount of control',
    caseStudy: {
      company: {
        name: 'Sublime Security',
        logo: sublime,
        mark: 1.25,
      },
      subline: 'I lead design for ADÉ, Sublime’s agent that writes detection rules to address missed threats.',
      brief: {
        when: '2025 to now',
        role: 'Staff Product Designer',
        team: '1 PM, engineers, 2 designers',
        outcome: 'New rule in under 2 hours, not days',
      },
      /** What the first slide says: the project's card. */
      opening: { title: 'An agent that closes security gaps left by missed threats', line: 'When a threat slips past coverage, ADÉ writes the rule that catches it next time.' },
      slides: {
        problem: {
          title: 'Before, every missed threat used to wait on an engineer',
          line: 'Someone had to write and test a new rule by hand, which took days or weeks.',
        },
        handoff: {
          title: 'Now, the team can hand it to ADÉ in one click',
          line: 'The team can kick off a new agent job directly from their usual investigation page.',
        },
        rule: {
          title: 'ADÉ writes a rule the team can read',
          line: 'Other vendors update a central model. ADÉ hands over code the team can read and modify.',
        },
        review: {
          title: 'A human decides whether it goes live',
          line: 'They see how the rule did on the last 14 days of email, including what it might get wrong.',
        },
        trust: {
          title: 'Once the team trusts ADÉ, it can do more alone',
          line: 'The team chooses which threats ADÉ starts on by itself, and how well a rule must score to skip review.',
        },
        alone: {
          title: 'Then a strong rule can go live on its own',
          line: 'This one is a 99% match in testing, enough to clear the bar the team set.',
        },
        outcome: {
          title: 'A missed threat now gets a rule in under 2 hours',
          line: 'And each team still decides how much agent autonomy fits their workflow.',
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
      /** What the first slide says: the project's card. */
      opening: { title: 'Every question meant learning a query language', line: 'At JupiterOne, asking about your security meant writing J1QL, a language new customers didn’t know.' },
      slides: {
        hero: { title: 'Build a query by choosing, and learn the language as you go', line: 'Each choice writes a piece of J1QL, and the code is one switch away.' },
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
          title: 'New customers were querying on day one',
          line: 'Their first query took 1 day, not 21.',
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
      /** What the first slide says: the project's card. */
      opening: { title: 'Customers wanted bot defense. We already had the pieces.', line: 'This is how we turned that into something to sell, without building a new product.' },
      slides: {
        hero: { title: 'Bot defense, built from the platform’s own parts', line: 'Bot traffic tagged by type, with the same Signals and rules as the rest of the platform.' },
        problem: {
          title: 'Customers were bending the firewall to fight bots',
          line: 'They wrote their own Signals to tag bot traffic, stretching the firewall beyond its original focus.',
        },
        bet: {
          title: 'The expected answer was a separate bot product. I bet on the platform.',
          line: 'A dozen customer interviews showed we already had the pieces. Customers needed them connected.',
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
          title: 'Extending the platform beat building a new product',
          line: 'It became a repeatable kit pattern. More kits were underway when the company was acquired and the work paused.',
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
      /** What the first slide says: the project's card. */
      opening: { title: 'Sublime’s product team needed one place to prototype with AI', line: 'So I built Design Studio, where people and coding agents design with the product’s real parts.' },
      slides: {
        hero: { title: 'A prototype in it, made from Sublime’s own product', line: 'Real components and rules, so a design looks like the product it will become.' },
        bet: {
          title: 'AI prototypes were isolated, and product code too heavy',
          line: 'Design Studio is the middle ground: the product’s real components, in a repo of its own, so trying ideas stays fast.',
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

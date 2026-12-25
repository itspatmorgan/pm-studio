// Case studies, from itspatmorgan.com's src/content/projects/ frontmatter (drafts left out). Taken from the site at c29a77f, the deployed version on 2026-12-21; the record of it, so fix only what was taken wrongly.
import img0 from '../assets/site/logos/square-sublime.svg';
import img1 from '../assets/site/share/work-sublime-agents.jpg';
import img2 from '../assets/site/projects/query/thumbnail-query-light-wide.webp';
import img3 from '../assets/site/logos/square-jupiterone.svg';
import img4 from '../assets/site/share/work-query-language.jpg';
import img5 from '../assets/site/projects/expansion/thumbnail-expansion-light-wide.webp';
import img6 from '../assets/site/logos/square-sigsci.svg';
import img7 from '../assets/site/share/work-expansion.jpg';
import img8 from '../assets/site/studio-case/design-studio-mark.svg';
import img9 from '../assets/site/share/work-design-studio.jpg';

export type CaseStudy = { company: { name: string; logo: string }; subline: string; shareDescription?: string; shareImage?: string; brief: { when: string; role: string; team: string; outcome: string }; slides: Record<string, { title: string; line?: string }> };
export type Project = { id: string; title: string; type: 'professional' | 'experiment'; description: string; summary?: string; skills: string[]; sortOrder: number; image?: string; caseStudy?: CaseStudy };

export const projects: Project[] = [
  {
    "id": "sublime-agents",
    "title": "Giving a security agent the right amount of control",
    "type": "professional",
    "description": "At Sublime Security, I lead design for ADÉ, an AI agent that writes detection rules, and gives security teams control over its autonomy.",
    "skills": [
      "AI Agent Design",
      "Product Strategy",
      "Interaction Design"
    ],
    "sortOrder": 0,
    "summary": "Designed an AI agent that writes detection rules, and gives security teams control over its autonomy.",
    "caseStudy": {
      "company": {
        "name": "Sublime Security",
        "logo": img0
      },
      "subline": "I lead design for ADÉ, Sublime’s agent that writes detection rules to address missed threats.",
      "shareImage": img1,
      "brief": {
        "when": "2025 to now",
        "role": "Staff Product Designer",
        "team": "1 PM, engineers, 2 designers",
        "outcome": "New rule in under 2 hours, not days"
      },
      "slides": {
        "problem": {
          "title": "Each missed threat needed a new rule",
          "line": "An engineer wrote and tested each rule by hand, so a fix took days or weeks."
        },
        "bet": {
          "title": "The agent writes rules that people can read and change",
          "line": "Other vendors update a central model. ADÉ writes a rule each team can read, edit and turn off."
        },
        "handoff": {
          "title": "The agent starts where the team finds the threat",
          "line": "One click beside the verdict starts a job, and the job page shows each step ADÉ does."
        },
        "evidence": {
          "title": "Each rule shows what it would catch before it goes live",
          "line": "ADÉ runs each rule on the last 14 days of email and shows what it catches and wrongly blocks."
        },
        "limits": {
          "title": "Each team decides how much the agent does alone",
          "line": "A team sets when ADÉ starts a job and the test score a rule needs to go live."
        },
        "outcome": {
          "title": "Missed threats now get a rule in under 2 hours",
          "line": "A fix that took an engineer days or weeks now arrives as a rule ready to accept."
        }
      }
    }
  },
  {
    "id": "query-language",
    "title": "Making a complex query language approachable",
    "type": "professional",
    "description": "At JupiterOne, I designed a visual query builder that taught J1QL, a proprietary graph query language, as customers used it.",
    "skills": [
      "Interaction Design",
      "Prototyping",
      "UI Design"
    ],
    "sortOrder": 1,
    "summary": "Designed a visual query builder that taught a complex query language as customers used it.",
    "image": img2,
    "caseStudy": {
      "company": {
        "name": "JupiterOne",
        "logo": img3
      },
      "subline": "I designed a visual query builder that taught J1QL as customers used it.",
      "shareDescription": "At JupiterOne, I designed a visual query builder that taught J1QL as customers used it.",
      "shareImage": img4,
      "brief": {
        "when": "2022, pre-ChatGPT",
        "role": "Lead Product Designer",
        "team": "Designer + engineer, 3 months",
        "outcome": "First query in 1 day, not 21"
      },
      "slides": {
        "problem": {
          "title": "A blank box. No guidance.",
          "line": "Every question had to be written in J1QL, a proprietary graph query language. New customers didn’t know what to ask, or how."
        },
        "insight": {
          "title": "I bet the language was worth teaching",
          "line": "The language was feature-rich but simple at its core. Getting the most out of the platform meant learning it."
        },
        "explore": {
          "title": "First, I showed people what they could ask",
          "line": "With our security team and customers, I organized hundreds of cyber asset types into categories anyone could browse."
        },
        "filtering": {
          "title": "Then, I showed them how to ask for it",
          "line": "They built the query visually, and every control mapped to a piece of the language."
        },
        "relationships": {
          "title": "And I pushed toward full parity with the language",
          "line": "Even direction, written as << or >> in a query, became a control people could see and switch."
        },
        "outcome": {
          "title": "New customers were querying on day one"
        },
        "today": {
          "title": "Today, I’d start with natural language",
          "line": "I’d let people ask in plain language, translate it into a query, and teach the language through that translation."
        }
      }
    }
  },
  {
    "id": "expansion",
    "title": "Expanding a security platform for a new use case",
    "type": "professional",
    "description": "At Signal Sciences, I shaped how a new bot defense SKU came to market by extending the platform instead of building a separate product.",
    "skills": [
      "Product Strategy",
      "Systems Design",
      "UX Architecture"
    ],
    "sortOrder": 2,
    "summary": "Shaped how a new SKU came to market by extending the platform, not rebuilding it.",
    "image": img5,
    "caseStudy": {
      "company": {
        "name": "Signal Sciences",
        "logo": img6
      },
      "subline": "I shaped how we brought a new SKU to market: better for customers and simpler to deliver.",
      "shareDescription": "At Signal Sciences, I shaped how we brought a new SKU to market: better for customers and simpler to deliver.",
      "shareImage": img7,
      "brief": {
        "when": "2019",
        "role": "Senior Product Designer",
        "team": "Product pod, about 3 months",
        "outcome": "A repeatable kit pattern"
      },
      "slides": {
        "problem": {
          "title": "Customers were bending the firewall to fight bots",
          "line": "They wrote their own Signals to tag bot traffic, stretching the firewall beyond its original focus."
        },
        "bet": {
          "title": "The expected answer was a separate bot product. I bet on the platform.",
          "line": "A dozen customer interviews showed we already had the pieces. Customers needed them connected."
        },
        "mapping": {
          "title": "I mapped where Signals and rules could act on a request",
          "line": "With our tech lead, I diagrammed the agent so the team could align before building the content."
        },
        "response": {
          "title": "I paired ready‑made detection with automatic response",
          "line": "Templated Signals tagged common bots, and rules blocked them without customers writing their own."
        },
        "monitoring": {
          "title": "I made it easy to see the defense working",
          "line": "Ready‑made dashboards tracked bot activity before and after rules took effect."
        },
        "outcome": {
          "title": "Extending the platform beat rebuilding it",
          "line": "More kits were underway when the company was acquired and the work paused."
        }
      }
    }
  },
  {
    "id": "design-studio",
    "title": "Building a design environment for people and agents",
    "type": "professional",
    "description": "I designed and built Design Studio on my own: the environment where Sublime's product team and their agents prototype together, and an open-source version for any team.",
    "skills": [
      "Design Tools",
      "AI Agent Workflows",
      "Design Systems",
      "Prototyping in Code"
    ],
    "sortOrder": 3,
    "summary": "Designed and built the environment where Sublime's product team and their agents prototype together, then open-sourced it.",
    "caseStudy": {
      "company": {
        "name": "Design Studio",
        "logo": img8
      },
      "subline": "Design Studio is an AI prototype sandbox for designers and product managers who build. I built it on my own for Sublime’s product team, then rebuilt it as open source.",
      "shareImage": img9,
      "brief": {
        "when": "2026 to now",
        "role": "Sole designer and builder",
        "team": "About 12 at Sublime",
        "outcome": "Adopted team-wide"
      },
      "slides": {
        "bet": {
          "title": "AI prototypes were isolated, and product code too heavy",
          "line": "Design Studio is the middle ground. It uses the product’s real components and rules, so designs look real, but lives in its own repo, so trying ideas stays fast."
        },
        "adoption": {
          "title": "The whole product team designs in one place",
          "line": "About a dozen people have made hundreds of prototypes, with several more each week."
        },
        "agents": {
          "title": "Agents work from context and skills designed for the team",
          "line": "People build by asking coding agents. A deliberate suite of rules, product context and skills shapes what each agent knows and does."
        },
        "scope": {
          "title": "No one can break anyone else’s work",
          "line": "A deliberate scoping system knows who each contributor is and what they own. Changes in their scope approve themselves; anything shared gets a review."
        },
        "handoff": {
          "title": "Engineering builds from the prototype itself",
          "line": "The prototype’s folder is the handoff: its screens, its canvas and the notes that explain them."
        },
        "press": {
          "title": "Designers outside Sublime wanted one too",
          "line": "A podcast interview, a live lesson and a launch post brought Design Studio to a wider audience."
        },
        "rebuild": {
          "title": "Open source, so anyone can make their own",
          "line": "I rebuilt Design Studio from scratch for the design community, so any team can run one of its own."
        },
        "lesson": {
          "title": "From one folder to the whole team, and beyond",
          "line": "I built Design Studio for myself first. Then others started asking for it, so I kept building."
        }
      }
    }
  }
];

export const project = (id: string) => {
  const found = projects.find(p => p.id === id);
  if (!found) throw new Error(`Missing project ${id}`);
  return found;
};

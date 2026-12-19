import logo from '../../assets/sublime.svg';

/** The AI agent case study's words, exactly as itspatmorgan.com publishes them. */
export const agentCase = {
  title: 'Giving a security agent the right amount of control',
  caseStudy: {
    company: {
      name: "Sublime Security",
      logo: logo
    },
    subline: "I lead design for ADÉ, Sublime’s agent that writes detection rules to address missed threats.",
    brief: {
      when: "2025 to now",
      role: "Staff Product Designer",
      team: "1 PM, engineers, 2 designers",
      outcome: "New rule in under 2 hours, not days"
    },
    slides: {
      problem: {
        title: "Each missed threat needed a new rule",
        line: "An engineer wrote and tested each rule by hand, so a fix took days or weeks."
      },
      bet: {
        title: "The agent writes rules that people can read and change",
        line: "Other vendors update a central model. ADÉ writes a rule each team can read, edit and turn off."
      },
      handoff: {
        title: "The agent starts where the team finds the threat",
        line: "One click beside the verdict starts a job, and the job page shows each step ADÉ does."
      },
      evidence: {
        title: "Each rule shows what it would catch before it goes live",
        line: "ADÉ runs each rule on the last 14 days of email and shows what it catches and wrongly blocks."
      },
      limits: {
        title: "Each team decides how much the agent does alone",
        line: "A team sets when ADÉ starts a job and the test score a rule needs to go live."
      },
      outcome: {
        title: "Missed threats now get a rule in under 2 hours",
        line: "A fix that took an engineer days or weeks now arrives as a rule ready to accept."
      }
    }
  },
};

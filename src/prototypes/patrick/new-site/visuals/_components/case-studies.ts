// The case studies' titles and companies, as the New site prototype has them (its _data/case-studies.ts), for their share cards. A
// visual can't import a prototype's files, so keep these in step when a title changes there.
const all = {
  'sublime-agents': { title: 'Giving a security agent the right amount of control', company: 'Sublime Security' },
  'query-language': { title: 'Making a complex query language approachable', company: 'JupiterOne' },
  'design-studio': { title: 'Building a design environment for people and agents', company: 'Design Studio' },
  expansion: { title: 'Expanding a security platform for a new use case', company: 'Signal Sciences' },
} as const;

export const caseStudy = (slug: keyof typeof all) => all[slug];

// The Links page (/links), from itspatmorgan.com's src/data/links.ts: where the LinkedIn and X bios point. A link-in-bio page, not a
// second homepage: one phone-width column of sections, each led by at most one large image card with up to two smaller links
// under it. Design Studio leads. Case studies come from their collection and media from community.ts; this file holds the rest
// of the words, the pictures and the order, as the site's does.
import type { LinkCardProps, LinkRow } from '@/systems/website/components/link-card';
import { mediaFeatures } from './community';
import { project } from './projects';
import { designStudioMark, essayBuildADesignOs, essayRebuiltPortfolio, shareAbout, shareCommunity, shareDesignStudio, shareWork } from './images';

export const linksPage = {
  name: 'Patrick Morgan',
  // The homepage hero's current work, as three short beats. The line wraps only between beats.
  beats: ['Designing at Sublime.', 'Writing Unknown Arts.', 'Building Design Studio.'],
};

const media = (href: string) => {
  const feature = mediaFeatures.find(item => item.href === href);
  if (!feature) throw new Error(`The links page lists ${href}, which the media list no longer has`);
  return feature;
};
const row = (href: string): LinkRow => {
  const feature = media(href);
  return { label: feature.title, detail: feature.sub, href: feature.href, image: feature.image };
};
const shareImage = (id: string) => {
  const image = project(id).caseStudy?.shareImage;
  if (!image) throw new Error(`The links page lists the ${id} case study, which has no share image`);
  return image;
};

// Design Studio leads the page: it's the work Patrick most wants people to find.
export const designStudio = {
  card: { label: 'Design Studio', detail: 'An open-source prototyping environment', href: '/design-studio', image: shareDesignStudio } satisfies LinkCardProps,
  rows: [
    { label: 'Source on GitHub', detail: 'itspatmorgan/design-studio', href: 'https://github.com/itspatmorgan/design-studio', image: 'github' },
    { label: 'Design Studio case study', detail: 'How I designed and built it', href: '/work/design-studio', image: shareImage('design-studio'), focus: 'right' },
  ] satisfies LinkRow[],
};

const dive = media('https://www.youtube.com/watch?v=628c4YuxAEM');
export const watchAndListen = {
  card: { label: dive.title, detail: dive.sub, href: dive.href, image: dive.image, video: true } satisfies LinkCardProps,
  rows: [row('https://x.com/itspatmorgan/status/2114742504738443277'), row('https://maven.com/p/0e87f2/build-your-own-ai-design-sandbox')] satisfies LinkRow[],
};

// Two Unknown Arts essays Patrick picked, under the newsletter card. They link to unknownarts.com and show each essay's own cover.
const essayDate = (date: string) => new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
export const essayRows: LinkRow[] = [
  { label: 'Build a Design OS', published: '2026-08-30', href: 'https://www.unknownarts.com/p/build-a-design-os', image: essayBuildADesignOs },
  { label: 'How I Rebuilt My Portfolio With Claude Code', published: '2026-05-24', href: 'https://www.unknownarts.com/p/how-i-rebuilt-my-portfolio-with-claude', image: essayRebuiltPortfolio },
].map(({ published, ...essay }) => ({ ...essay, detail: essayDate(published) }));

export const workCard: LinkCardProps = { label: 'Work', detail: 'Case studies from 14+ years of work', href: '/work', image: shareWork, focus: 'right' };
// The case studies listed under the Work card, in this order. Design Studio's sits in its own section.
export const caseStudyRows: LinkRow[] = ['sublime-agents', 'query-language'].map(id => {
  const study = project(id);
  return { label: study.title, detail: study.caseStudy?.company.name ?? '', href: `/work/${id}`, image: shareImage(id), focus: 'right' };
});

export const moreRows: LinkRow[] = [
  // Patrick's own Design Studio replaces the Lab as the home for experiments.
  { label: 'Studio', detail: 'My prototypes and experiments', href: 'https://studio.itspatmorgan.com', image: designStudioMark, focus: 'mark' },
  { label: 'About', detail: "I've never been easy to put in a box.", href: '/about', image: shareAbout, focus: 'right' },
  { label: 'Community', detail: 'Writing, events, and community', href: '/community', image: shareCommunity, focus: 'right' },
];

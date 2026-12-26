// Words and addresses more than one page uses, as itspatmorgan.com has them.
export const SITE = 'https://itspatmorgan.com';
export const STUDIO = 'https://studio.itspatmorgan.com';
export const ENGINE = `${STUDIO}/prototypes/vjwrvf5t8z1cbwy3/artifacts/tc3b4fm8y98jv6nx`;

// A page of Design Studio that opens over this one. In a studio it's that studio's own, and on his site it's the published one. They have to
// share a domain, since a browser won't let a page inside another site's keep anything, and the studio needs to.
const here = typeof location === 'undefined' || /(^|\.)itspatmorgan\.com$/.test(location.hostname) ? STUDIO : location.origin + import.meta.env.BASE_URL.replace(/\/$/, '');
const inside = (prototype: string, id: string, search = '') => ({
  href: `${STUDIO}/prototypes/${prototype}/artifacts/${id}`,
  src: (mode: 'light' | 'dark') => `${here}/prototypes/${prototype}/artifacts/${id}?studio-frame=alone&studio-theme=${mode}${search && `&${search}`}`,
});
/** A page of Design Studio with the studio around it, for when where it's made is what's on show. */
const within = (path: string) => ({
  href: `${STUDIO}${path}`,
  src: (mode: 'light' | 'dark') => `${here}${path}?studio-frame=studio&studio-theme=${mode}`,
});
/** Where each page of this site was designed, by the name the page gives itself. */
const site = 'q7s1y5bs2efbmad8';
export const DESIGNED = {
  home: within(`/prototypes/${site}/artifacts/eraqz1r5kvftbfjp`),
  work: within(`/prototypes/${site}/artifacts/t8xta0xmfn90ds57`),
  'design-studio': within(`/prototypes/${site}/artifacts/01w99kx8sxvhv9ca`),
  writing: within(`/prototypes/${site}/artifacts/vfat5bv7rvxbjkzk`),
  essay: within(`/prototypes/${site}/artifacts/xqq9chpa0h15hx0a`),
  principles: within(`/prototypes/${site}/artifacts/d2tyfv5vnc1cke4n`),
  about: within(`/prototypes/${site}/artifacts/eetnt50c8jmcz957`),
  colophon: within(`/prototypes/${site}/artifacts/8kee0r2cha41r7m1`),
  links: within(`/prototypes/${site}/artifacts/jtcr8wjcv66rvnt9`),
  'not-found': within(`/prototypes/${site}/artifacts/z7n6ywrkmm4xfjq3`),
};

const rua = 'fjyyzgfcb0h6dd6e';
/** The whole project in the studio, with everything that went into it. */
export const RUA_MADE = within(`/prototypes/${rua}`);
export const STREET = inside(rua, 'k7m4p9r2v5w8x3z6');
/** Every picture that makes the street, opened at the house that visitors design. */
export const BREAKDOWN = inside(rua, 'pkggwn6fjpkafgaz', 'studio-at=3700,1980,3160,1960');
export const MIXER = inside(rua, 'c27fcchhr1jqxt8t');
const room = 'e7e8p5tfv5qac5f4';
export const ROOM = inside(room, '52j87yyb55pxcc4x');
export const ROOM_MADE = within(`/prototypes/${room}`);
/** Every layer of the room, opened at the first drawing that takes it apart. */
export const ROOM_LAYERS = inside(room, '42hmaghvyhtsbvhf', 'studio-at=0,2100,7000,1800');
export const ROOM_MIXER = inside(room, '26zykykdrmam9q3b');
/** The Pattern Engine's workbench, on the drawing that's up. */
export const PATTERNS = (search: string) => inside('vjwrvf5t8z1cbwy3', 'tc3b4fm8y98jv6nx', search);
/** Pixel Mark's workbench, on the mark that's up. */
export const MARK = (search: string) => inside('kxbw5ptd7sw2ttb8', 'd30j7xf8g25pp3vq', search);
/** The studio's project of drawings, one for each principle, where each can be opened and its versions seen. */
export const DRAWINGS = {
  href: `${STUDIO}/prototypes/z8h2z669qza76t6w`,
  src: (mode: 'light' | 'dark') => `${here}/prototypes/z8h2z669qza76t6w?studio-frame=alone&studio-theme=${mode}`,
};
/** His studio itself, from its front page, with its own navigation, since there it's the whole of it that's on show. */
export const MY_STUDIO = within('/');
/** The design system this site is built with. */
export const UADS = `${STUDIO}/systems/h3km0jrgm7p9zny3`;
export const REPOSITORY = 'https://github.com/itspatmorgan/design-studio';

/** The case studies, by the slug the live site gives each, and where each is here. */
export const work = [
  { slug: 'sublime-agents', to: 'work#sublime-agents' },
  { slug: 'query-language', to: 'work#query-language' },
  { slug: 'design-studio', to: 'work#design-studio' },
  { slug: 'expansion', to: 'work#expansion' },
] as const;

/** Ovid, Metamorphoses VIII.188: Daedalus turns to the craft that will get him out. */
export const epigraph = {
  latin: 'Et ignotas animum dimittit in artes, naturamque novat.',
  english: 'He sets his mind to unknown arts, and makes nature new.',
  source: 'Ovid, Metamorphoses VIII.188',
};

/** Conversations and features, as the site's Community page lists them. */
export const features = [
  { title: 'Dive Club interview', sub: 'Podcast · Aug 2026', href: 'https://www.youtube.com/watch?v=628c4YuxAEM', image: 'https://i.ytimg.com/vi/628c4YuxAEM/maxresdefault.jpg', alt: 'Dive Club episode cover: building an agent-agnostic prototyping platform' },
  { title: 'Maven Lightning Lesson', sub: 'With Xinran Ma · 600+ registered', href: 'https://maven.com/p/0e87f2/build-your-own-ai-design-sandbox', image: 'https://d2426xcxuh3ht5.cloudfront.net/f9OPHTgQSIKMI3CQ7KfX_Duo%20Instructor%20-%20theme%20a.jpg', alt: 'Maven lesson cover: Build your own AI design sandbox, with Patrick Morgan and Xinran Ma' },
  { title: 'Design with AI article', sub: 'By Xinran Ma · Oct 2026', href: 'https://designwithai.substack.com/p/design-studio', image: 'https://substackcdn.com/image/fetch/$s_!U9Xk!,w_1200,h_675,c_fill,f_jpg,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F486da4eb-32cf-4981-92f0-3a13033f8f53_1350x1080.jpeg', alt: "Cover of Xinran Ma's Design with AI article on Design Studio" },
];

/** The essays to begin with. */
export const beginWith = ['build-a-design-os', 'ai-needs-a-plan', 'turn-your-portfolio-into-a-laboratory', 'how-i-rebuilt-my-portfolio-with-claude-code', 'prototype-code-is-not-production-code-and-thats-okay', 'your-instructions-now-run-like-code'];

/** The one essay that has its page here, to show what every essay's is. The rest open on the live site. */
export const HERE = 'how-i-rebuilt-my-portfolio-with-claude-code';

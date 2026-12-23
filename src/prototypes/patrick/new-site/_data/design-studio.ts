// What the Design Studio page says in code on the live site (src/pages/design-studio.astro and src/data/design-studio-setup.ts,
// checked 2026-12-19), word for word.
import { REPOSITORY, SITE } from './site';

export const liveDemo = `${SITE}/design-studio-demo/`;
/** The demo, opened over the page. */
export const DEMO = { href: liveDemo, src: () => liveDemo };
export const agentText = `${SITE}/design-studio/agent.txt`;
export const setupGuide = `${REPOSITORY}/blob/v0.7.1/src/platform/context/installing.md`;
export const publishingGuide = `${REPOSITORY}/blob/main/src/platform/context/publishing.md`;
export const installationPrompt = `Install Design Studio from release v0.7.1 using ${setupGuide}. Use the repository installation guide without a plugin installer. Help me choose a folder, preserve existing files, and verify the running preview. Then help me open the Design Studio folder in my agent harness.`;
export const publishingPrompt = "Help me publish my Design Studio with [hosting service] so [audience] can explore it. Follow my Design Studio's publishing instructions and guide me through setting up hosting. Review what will be shared and verify the published link.";

/** Community tools that pair with Design Studio, each shown by its maker's own artwork. */
export const communityTools = [
  { title: 'DialKit', sub: 'By Josh Puckett', image: 'https://dialkit.dev/og.png', alt: 'DialKit is a tool for shaping your ideas by feel', href: 'https://www.dialkit.dev/' },
  { title: 'Stageshow', sub: 'By Benji Taylor', image: 'https://benji.org/media/stageshow/og.png', alt: 'Interface pieces staged by Stageshow: controls, a dashboard, a keyboard, app icons and a music player', href: 'https://benji.org/stageshow' },
  { title: 'Skills for design engineers', sub: 'By Emil Kowalski', image: 'https://emilkowal.ski/skill/opengraph-image.jpg', alt: 'A small computer with a glowing letter e on its screen', href: 'https://emilkowal.ski/skill' },
];

// What the Design Studio page says in code on the live site (src/pages/design-studio.astro and src/data/design-studio-setup.ts,
// checked 2026-12-19), word for word.
import { REPOSITORY, SITE } from './site';

export const liveDemo = `${SITE}/design-studio-demo/`;
export const agentText = `${SITE}/design-studio/agent.txt`;
export const setupGuide = `${REPOSITORY}/blob/v0.7.1/src/platform/context/installing.md`;
export const publishingGuide = `${REPOSITORY}/blob/main/src/platform/context/publishing.md`;
export const installationPrompt = `Install Design Studio from release v0.7.1 using ${setupGuide}. Use the repository installation guide without a plugin installer. Help me choose a folder, preserve existing files, and verify the running preview. Then help me open the Design Studio folder in my agent harness.`;
export const publishingPrompt = "Help me publish my Design Studio with [hosting service] so [audience] can explore it. Follow my Design Studio's publishing instructions and guide me through setting up hosting. Review what will be shared and verify the published link.";

/** Community tools that pair with Design Studio. */
export const communityTools = [
  { name: 'DialKit', by: 'Josh Puckett', does: 'Live controls beside your interface for springs, easing, color and layout, so you tune a screen by feel and keep the values.', image: 'https://dialkit.dev/og.png', href: 'https://www.dialkit.dev/' },
  { name: 'Stageshow', by: 'Benji Taylor', does: 'A skill that has your agent build product UI demos, cursor walkthroughs and feature cards, then film them to check its work.', image: 'https://benji.org/media/stageshow/og.png', href: 'https://benji.org/stageshow' },
  { name: 'Skills for design engineers', by: 'Emil Kowalski', does: 'Skills to build, review and tune animation, test a UI with worst-case data, and make a web app feel native on a phone.', image: 'https://emilkowal.ski/skill/opengraph-image.jpg', href: 'https://emilkowal.ski/skill' },
];

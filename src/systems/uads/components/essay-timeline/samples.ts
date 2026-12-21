import type { Essay, Theme } from './essays';

// Four of his essays, for the parts' examples. A page gets its essays from wherever they're kept.
const rows: [string, string, string, string, string, number, Theme, boolean?][] = [
  ["2026-10-31", "design-studio-inside-an-open-source-prototyping-sandbox-for-design-teams", "Design Studio: Inside an Open-Source Prototyping Sandbox for Design Teams", "My interview with Xinran Ma for Design with AI, on building a shared prototyping sandbox and open-sourcing it", "attractor", 478, "AI"],
  ["2026-10-21", "design-studio-is-yours-to-try", "Design Studio is yours to try", "My open-source design sandbox is ready to share.", "planet", 397, "AI"],
  ["2026-10-11", "i-set-out-to-write-a-guide-i-built-a-tool-instead", "I set out to write a guide. I built a tool instead.", "How the open-source Design Studio came together, plus your invitation to try it first.", "sphere", 229, "AI"],
  ["2026-08-30", "build-a-design-os", "Build a Design OS", "How a prototype environment became a shared operating layer for design", "subdivision", 915, "Design", true],
];
export const sampleEssays: Essay[] = rows.map(([date, slug, title, about, pattern, seed, theme, featured]) => ({ date, slug, title, about, pattern, seed, theme, featured: !!featured }));

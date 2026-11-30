---
studioId: a2dth0349mer7mgw
title: Set up a studio
---

**Persona:** a studio owner. A design lead or design engineer starting a studio for themselves or their team. They're
comfortable in a terminal with an agent beside them, and want something running before they make choices.

**Goal:** go from nothing to a running studio with their own name, the right modules on, and a first prototype in their
own system or a starter.

## Steps

| # | Step | Where | What they do |
| --- | --- | --- | --- |
| 1 | Install | A terminal and the agent, from the installation guide | Clone a release, install tools and dependencies, start `pnpm dev`. |
| 2 | Open the folder in the agent | Their agent harness | Point the agent at the studio folder. The browser preview alone doesn't. |
| 3 | First look | `/`, with Welcome open | Read the introduction, open a sample prototype, see what the starters are. |
| 4 | Register themselves | The agent (`pnpm join`) | Become the first contributor, with a key, name and email. |
| 5 | Configure | `/settings`, or the agent (`pnpm studio configure`) | Name the studio, choose personal or team use, turn modules on or off. |
| 6 | Choose a system | `/systems`, a system's Overview | Keep a starter to explore, curate a kit, or bring their own React system. |
| 7 | Make a first prototype | `/prototypes`, or the agent (`pnpm new`) | Start one in the chosen system and see a view render. |

## Principles it leans on

- **Give people ownership:** the studio is a folder they own, and settings are plain JSON in `studio.config.json`.
- **Declare what the system provides:** configuration writes its defaults visibly, and validation names what's
  missing.
- **Let the human direct and the agent execute:** most setup steps are things the agent runs after the person decides.

## Known friction

- Setup crosses three places (terminal, agent, browser), and the person has to know which one each step happens in.
- Choices made in Settings and choices made through the agent end in the same file, but the two paths look unrelated.
- The starters (Product, Marketing, Echo) are example content, and it isn't obvious when or how to replace them.

## Open questions

- Should the studio show its own setup progress, so a person returning mid-setup sees what's left?
- How much of step 5 belongs in the browser rather than with the agent?

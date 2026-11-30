---
studioId: 3jt6mes9xxdwmwdm
title: Make and refine a prototype
---

**Persona:** a designer or product manager who builds. They have design and product judgment, and are taking on more
implementation through agents. Writing software shouldn't be a prerequisite.

**Goal:** go from an idea to something people can use and discuss, built with the team's real components, and refine
it through direct edits and agent direction.

## Steps

| # | Step | Where | What they do |
| --- | --- | --- | --- |
| 1 | Start | `/prototypes` | Make a new prototype, or ask the agent to (`pnpm new`). It's assigned the default system, written explicitly. |
| 2 | Describe it | The coding agent, beside Studio | The agent builds a first view with the assigned system's components. |
| 3 | See it | `/prototypes/<owner>/<id>` | The view renders live at the system's screens, and the file tree lists its artifacts. |
| 4 | Explore | A canvas in the prototype | Arrange views, diagrams and notes to compare options and sketch flows. |
| 5 | Refine | The view, with DialKit | Tune values with dials, then save them to code. |
| 6 | Explain | Documents and diagrams in the prototype | Write intent, states, decisions and open questions next to the work. |
| 7 | Share | Share or publish | Send a link for discussion, or publish for others. |

## Principles it leans on

- **Curate a strong starting point:** the default system and the first view make a result reviewable early.
- **Make context part of the working environment:** the system's context and skills guide the agent.
- **Let the human direct and the agent execute,** with direct edits where they're quicker.

## Known friction

To be filled from use. The places to look first, from the personas: starting from an empty page, knowing what
context to give the agent, and a prototype that looks finished while its behavior is still unclear.

## Open questions

- How the agent's work shows in Studio while it happens, beyond the files changing.
- How a canvas exploration turns into the prototype's main view.

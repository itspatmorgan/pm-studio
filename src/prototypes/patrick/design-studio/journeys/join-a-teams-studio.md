---
studioId: pk01jt2625rwkqfn
title: Join a team's studio
---

**Persona:** a contributor joining an existing studio. A designer or PM on a team whose studio already has systems,
prototypes and an Admin.

**Goal:** get the team's studio running locally, be registered under their own name, and start a prototype in the
team's default system without disturbing anyone's work.

## Steps

| # | Step | Where | What they do |
| --- | --- | --- | --- |
| 1 | Get the studio | Git and the agent | Clone the team's repository and install, from the team's instructions. |
| 2 | Register | The agent (`pnpm join`) | Add themselves as a contributor, with a GitHub username if the team shares there. |
| 3 | First look | `/`, with Welcome open | Welcome opens once for each contributor. Behind it, Home shows the team's work. |
| 4 | Find their work area | `/prototypes`, searching their name | Gallery search matches contributors, so they see their own prototypes among everyone else's. |
| 5 | Check permissions | `/contributors`, when Contributors is on | See who the Admins and system maintainers are, and what they can change. |
| 6 | Make a first prototype | `/prototypes`, or the agent (`pnpm new`) | Start one in the team's default system. |
| 7 | Share it | Git, and the published site | Push for review, and send a viewing link once it's published. |

## Principles it leans on

- **Give people ownership:** each contributor's prototypes live in their own folder, and others' work is read-only.
- **Declare what the system provides:** the default system and permissions are written down, not inferred.

## Known friction

- To fill from use. The first real run will be a second person joining this studio.

## Open questions

- What does a new contributor see first: the team's newest work, their empty area, or Welcome?
- Should joining show who to ask for access when a permission is missing?

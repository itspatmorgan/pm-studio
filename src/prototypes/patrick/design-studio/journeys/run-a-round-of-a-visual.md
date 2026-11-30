---
studioId: vehngv7wgwx3fkrs
title: Run a round of a visual
---

**Persona:** a brand and marketing creative director. Making a set of brand assets for the web is one of their most
frequent jobs. They direct: they set intent, judge, and decide. The agent makes the versions.

**Goal:** get one piece of a project from a first version to a pick, judged as part of its set, with each round's
direction recorded for the agent.

## Steps

| # | Step | Where | What they do |
| --- | --- | --- | --- |
| 1 | Find the project | `/visuals`, or a board tile on Home | Open a project from the index, or a piece from the board. |
| 2 | Judge the set | `/visuals/<project>`, All pieces | Read every piece at its pick in equal cells, and see which have no pick yet. |
| 3 | Open a piece | A piece's row in the navigation | The stage shows the lead version. The versions panel shows the chain. |
| 4 | Review versions | Versions panel | Step with ← →, and flag with P, S or X. Rejected versions fold away. |
| 5 | Compare | Compare in the header, or C | Pin one version, then pick another to see it beside the pin. |
| 6 | Direct the next round | "Next:" in the panel, or D | Write what to change. ⌘↵ saves it and copies the prompt for the agent. |
| 7 | Tune | Tune in the header, when the version has dials | Opens the plain viewer with DialKit. |
| 8 | Pick | P on the version | It becomes the piece's pick, on the board and in exports. |

## Principles it leans on

- **Let the human direct and the agent execute:** the person flags and writes direction, and the agent makes versions.
- **Build with parts that compose and grow:** the panel keeps one height at any number of versions.
- **Give people ownership:** pieces, versions, flags and directions are files (`meta.json`, `vNN.tsx`,
  `_iterations.json`).

## Known friction

- The agent hand-off goes through the clipboard. Pins on the stage that the agent reads directly would remove it.
- A piece can't yet say how it's made. Recipes (a skill, system assets, a template and checks, declared in the brand
  system) would show that on the piece and in the navigation.
- Nothing ships from here yet: no export at exact sizes, and no link for a stakeholder's sign-off.
- Pieces are judged out of their placement, without seeing them in a post, an unfurl or the Work grid.

## Open questions

- Where recipes live: the brand system (recommended in the Visuals review) or the module.
- Whether one piece holds several formats of one idea.

Source: the [Visuals review](https://claude.ai/artifact/Swg8SDU6sVuPER7cQDWw5S).

---
studioId: n5abbj9y07feepfy
title: "Building a design environment for people and agents"
---

Written from the [storyboard](./storyboard.excalidraw). Change it there and this follows.

## Sublime’s product team needed one place to prototype with AI

So I built Design Studio, where people and coding agents design with the product’s real parts.

![Opening](./case-study/opening/v02.tsx)

## A prototype in it, made from Sublime’s own product

Real components and rules, so a design looks like the product it will become.

![Workspace](./case-study/workspace/v02.tsx)

1. One canvas holds the brief, the lo-fi sketch and the hi-fi flow
2. Documents carry the why
3. Lo-fi sketches the structure
4. Hi-fi uses the product’s own components

## AI prototypes were isolated, and product code too heavy

Design Studio is the middle ground: the product’s real components, in a repo of its own, so trying ideas stays fast.

![One off to production](./case-study/one-off-to-production/v02.tsx)

1. One-off prototypes are flexible, but connect to nothing
2. The production repo is the source of truth, but slow to explore in
3. Design Studio sits between them: flexible to explore, true to your product

## Now the whole product team designs in one place

About a dozen people have made hundreds of prototypes, with more each week.

![One place](./case-study/one-place/v02.tsx)

1. One project, in one folder
2. The whole product team publishes here

## Agents work from context and skills designed for the team

People build by asking coding agents, guided by the team’s rules, context and skills.

![Context and skills](./case-study/context-and-skills/v02.tsx)

1. Every coding agent starts from the same place
2. AGENTS.md, the shared entry point
3. Rules load always, on demand, or as skills

## And no one can break anyone else’s work

Design Studio knows who owns what. Changes in your own scope approve themselves; anything shared gets a review.

![No one breaks work](./case-study/no-one-breaks-work/v02.tsx)

1. Each contributor works in a folder of their own
2. Changes inside it are approved on their own
3. Changes to shared code wait for a review

## Engineering builds from the prototype itself

The prototype’s folder is the handoff: its screens, its canvas and the notes that explain them.

![Builds from the prototype](./case-study/builds-from-the-prototype/v02.tsx)

1. A prototype is just a folder: its documents, its canvas, its screens
2. An engineer pulls the repo and points their agent at it
3. Skills engineering wrote turn it into production code

## Designers outside Sublime wanted one too, so I made it open source

After a podcast interview, a live lesson and a launch post, I rebuilt it from scratch so any team can run its own.

![Open source](./case-study/open-source/v02.tsx)

1. The open-source Studio: prototypes and systems in one place
2. A prototype keeps its screens, states and discovery side by side
3. Any screen switches to lo-fi from its menu

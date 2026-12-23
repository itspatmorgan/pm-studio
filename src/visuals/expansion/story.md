---
studioId: j6pps7p5rrt39ewa
title: "Expanding a security platform for a new use case"
---

Written from the [storyboard](./storyboard.excalidraw). Change it there and this follows.

## Customers wanted bot defense. We already had the pieces.

This is how we turned that into something to sell, without building a new product.

![Opening](./case-study/opening/v02.tsx)

## Bot defense, built from the platform’s own parts

Bot traffic tagged by type, with the same Signals and rules as the rest of the platform.

![Hero](./case-study/hero/v02.tsx)

1. Requests with bot signals, over a day
2. How much of it was each kind of bot

## Customers were bending the firewall to fight bots

They wrote their own Signals to tag bot traffic, stretching the firewall beyond its original focus.

![Bending the firewall](./case-study/bending-the-firewall/v02.tsx)

1. The rule matches a scripted user agent
2. It looks only at product pages
3. It tags those requests with a custom signal
4. It blocks IPs over 100 signals a minute
5. A rule built only to tag and block likely bots

## The expected answer was a separate bot product. I bet on the platform.

A dozen customer interviews showed we already had the pieces. Customers needed them connected.

![Bet on the platform](./case-study/bet-on-the-platform/v02.tsx)

1. Three questions customers asked about bots
2. Signals already detected bots
3. Rules and alerts already took action
4. Dashboards already showed the activity

## First, I mapped where Signals and rules act on a request

With our tech lead, I diagrammed the agent so the team could align before building the content.

![Where signals act](./case-study/where-signals-act/v02.tsx)

1. A request goes to the server, and the response comes back
2. The agent sits between client and server
3. The agent works in phases before and after the server
4. A collector sends incoming data to the cloud and back
5. A second collector does the same for outgoing data
6. The full agent processing flow

## Then I paired ready‑made detection with automatic response

Templated Signals tagged common bots, and rules blocked them without customers writing their own.

![Detection and response](./case-study/detection-and-response/v02.tsx)

1. Templated Signals tag common bots
2. A rule flags and blocks scraper IPs
3. The timeline records each step

## And I made it easy to see the defense working

Ready‑made dashboards tracked bot activity before and after rules took effect.

![Defense working](./case-study/defense-working/v02.tsx)

1. Bot signals, by type and against the period before
2. Below them, bot scores and bot traffic against the rest

## Extending the platform beat building a new product

It became a repeatable kit pattern. More kits were underway when the company was acquired and the work paused.

![Extending the platform](./case-study/extending-the-platform/v02.tsx)

1. Three pieces: Signals, rules and dashboards
2. Together they make a Bot Kit
3. An API Security Kit from the same pieces
4. An OWASP Attack Kit from the same pieces

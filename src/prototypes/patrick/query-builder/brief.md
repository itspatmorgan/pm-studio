---
studioId: wyxnbbsw695nexz8
title: Brief
---

# Brief

How I designed the visual query builder that taught J1QL as JupiterOne’s customers used it.

The story itself is on the [storyboard](./storyboard.excalidraw), and reads top to bottom in the [story](./story.md).

## The project

| | |
| --- | --- |
| Company | JupiterOne |
| When | 2022, pre-ChatGPT |
| Role | Lead Product Designer |
| Team | Designer + engineer, 3 months |
| Outcome | First query in 1 day, not 21 |

## Who it's for

Design leaders and hiring managers scanning the Work page, and people reading the case study end to end. They know product design; most don't know cyber asset security or graph queries.

## The message

The language was worth teaching, not hiding. Every visual should show a choice in the builder becoming a piece of the language, so the reader learns a little J1QL too. Never a form that replaces the code.

## Words and product to use

Use the real product and its words. Never stand-ins.

- **J1QL**, JupiterOne's own graph query language.
- The three parts of a query: **what to find** (a type of asset), **which ones** (a property and its value) and **how it connects** (a relationship to another asset).
- **FIND**, **WITH** and **THAT**, the language's keywords, in capitals.
- **<<** and **>>**, the direction of a relationship.
- One example throughout: production data stores, and the access policies that allow them.

## Decided

- The opening puts the query's code in front and the builder behind it. The controls alone look like any form, and the code alone reads like documentation.
- The code sits above the controls, never over the ones it maps to.
- The code and its control light up one pair at a time, then rest. All of them lit at once was noise.

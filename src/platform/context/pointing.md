---
title: Pointing
description: How an agent reads what the person has open and selected in the studio, and how a page adds to it.
---

Direction happens in the conversation, and Studio does the pointing: someone says "make this calmer", and the agent finds out what "this" is.

`pnpm studio here` prints it as JSON, from the page of this studio they used last:

| Field | What it says |
| --- | --- |
| `file`, `type`, `address`, `title` | What's open. `showing: "source"` when it's open as source. |
| `pointedAt` | The element they pointed at: its words, its size, the view it's in, and `written`, the lines that make it, from the element outwards. |
| `selectedText` | The words they selected, on the page or in a view. |
| What the artifact adds | A document's `lines` and `section`, a canvas's `selected` elements (or those `onScreen`), a visual's `version` and `format`, a video's `second`. |
| `lastUsed` | How long ago they used the page. |

When that doesn't settle it, `pnpm studio here --click` has them click what they mean and waits for it, a minute at most. The page they used last asks for the click. They can start it themselves with "Point at something" in search. There's no keyboard shortcut: it's something an agent does as they talk.

A library's component is written in the library, so the first line in `written` is often there. The last ones are where the view uses it, which is usually what to change.

It works in a local studio, for an agent on the same computer. For an agent elsewhere, such as in the cloud, the person copies the same thing as text, with the outline's copy button or "Copy what I have open and selected" in search, and pastes it. The page is read when an agent asks, and nothing is recorded in between. A published build has none of this.

## Adding what a page knows

A page with a selection of its own calls `usePointing` (`#studio/data`) with a function that returns it as plain values, in words an agent would use:

```tsx
usePointing(() => ({ second: player.at, playing: player.playing }));
```

## Implementation

- `src/platform/app/pointing/`: `pointing.ts` reads the page, `element.ts` finds and describes an element, through the views on a page, `Pointer.tsx` is the click and its outline, and `copy.ts` copies it as text.
- `src/platform/node/build/vite-pointing-plugin.js`: asks the open pages, and turns the served code's lines into the file's. Only the studio's own page and commands on this computer may ask.
- `src/platform/node/cli/studio-here.js`: the command. `src/platform/node/lib/running.js` finds the studio, whatever port it's on.

# Document contract

Prototype documents are `.md` files rendered as plain Markdown, with optional frontmatter for title, description, and contents navigation. They do not execute JSX; raw HTML is displayed as text. The shared reader supplies GitHub-style Markdown, code highlighting, Mermaid fences, and same-prototype artifact embeds. An embed fills the column: a file drawn at one fixed size is laid out at that size and shown whole, in a frame of its exact shape; anything else is a box 0.6 of the column's width tall, 220 to 440px (`src/platform/app/artifacts/ArtifactEmbed.tsx`).

## Writing on the page

In a local studio, someone who can change a document writes on its page. Everyone else, and every published studio, gets the reader, and the editor is never in a published build.

- **It looks the same.** The page keeps the reader's type and spacing. Markdown marks show only on the words the cursor is in. Tables are written in by cell, and diagrams and embeds stay drawn. The title and description are fields of their own, and everything else in the frontmatter is left as it is.
- **The file is the document.** What's typed is plain Markdown, and only the words that change are rewritten. It saves by itself after a quiet moment, and before the page is left. A save that fails is said on the page and tried again.
- **An agent can write at the same time.** Changes to the file come in as they're saved, marked for a moment, and merge with what's being typed. Where both changed the same words, the typed ones stay and the page says so. Undo takes back only what was typed.

⌘' still shows the Markdown itself, which is also where to change a diagram.

## Ownership

This module owns prototype Markdown. System knowledge and the Manual retain independent Markdown support when it is disabled or removed. Source access follows prototype ownership and the [shared editor contract](../../context/maintainers/source.md).

## Implementation

This optional module owns prototype Markdown. Follow the [manage-modules skill](../../skills/manage-modules/SKILL.md) for removal. See the [file-type contract](../../context/file-types.md) for extension behavior.

- `type.ts`: what the build reads: the `.md` extension, a template (a title and an empty-document line), and the checks on frontmatter.
- `open.tsx`: the icon, how a document loads, and its page.
- `src/platform/app/docs/`: the shared Markdown reader and page style. The system context uses this reader independently.
- `src/platform/app/docs/DocumentPage.tsx`: the page, which is the editor or the reader. `documentEditor.ts` keeps the editor out of a published build.
- `src/platform/app/docs/editor/`: the editor, on CodeMirror. `livePreview.ts` draws the Markdown, `table.ts` its tables, `head.ts` reads and changes the title and description, `useDocumentFile.ts` saves and takes in changes, and `mergeText.ts` merges the two.
- `src/platform/node/build/rehype-mermaid.js`: preserves Mermaid fences before code highlighting. The shared reader maps them to `MermaidDiagram.tsx` for lazy SVG rendering.
- `loader.ts`: the glob of document files for the deployed site.

Agent contract: `src/platform/modules/document/skills/write-document/SKILL.md`.

Page loading follows the [shared navigation handoff](../../context/maintainers/source.md#navigation-handoff). Route loaders prepare the reader and content before replacing the current page.

File-backed Markdown readers use the [shared lifecycle contract](../../context/maintainers/source.md#artifact-revision-and-preview-lifecycle). Local compiled inputs and a DOM commit acknowledge the document revision. Nested diagrams and view embeds retain independent lifecycles. Content updates preserve document scroll; unknown revision evidence does not prevent reading.

# Prototype contract

Application mutations use the public `#studio/data` clients. They own successful manifest application and refresh; UI callers own navigation and notices. Create, copy, and rename receipts contain permanent IDs and current source locations. File-operation receipts include an artifact ID when the resulting path is an artifact. Systems owns system-source and creation routes.

This reference owns prototype files, metadata, links, dependency boundaries, and deployment status. Agent operating behavior belongs in the [build-prototype skill](skills/build-prototype/SKILL.md).

## Artifacts and files

An artifact is a navigable piece of prototype work backed by a file: a view, document, diagram, or canvas. Its owning file-type module determines how it opens and previews. This names the existing openable-file model; it adds no registration or separate storage.


A prototype lives at `src/prototypes/<contributor>/<id>/` and requires `meta.json`.

Views are `.tsx` or `.jsx` files with a default-exported React component. New views use `.tsx`. Plain `.jsx` is not type-checked.

Folders organize files at any depth. A file or folder starting with `_` is a helper. Helper contents do not become navigation artifacts.

Enabled file types determine other artifacts. Documents and canvases require their respective modules. Assets remain ordinary files. Follow the [static asset convention](../../context/assets.md) for their ownership, locations, and imports.

Artifact IDs are unique across retained resources. Source navigation paths must also be unambiguous: `main.tsx` and `main.md` cannot share the same extensionless path in one folder.

Create artifacts through Studio’s file operations or preserve the declared ID while editing an existing file. Directly authored new files get their IDs from the running dev server as they appear. Without it, preview `pnpm studio identify <prototype-folder> --json`, then apply with `--yes`. Either way, only missing IDs are assigned within that owner’s prototype; it does not replace existing IDs. Builds reject unidentified artifacts, including retained disabled types.

## Metadata

For agent inspection, run `pnpm studio context src/prototypes/<contributor>/<prototype> --json`. It reports assignment, pending rebuild, contributor scope, enabled modules, and system entry paths without writing files. Assignment validation is shared with the manifest; inspect artifact content and relevant guidance separately.

| Field | Contract |
| --- | --- |
| `formatVersion` | Required version of the `meta.json` format, `1` ([Format versions](../../context/formats.md)). Creation writes it; a missing or unknown value skips the prototype with an error naming the file. |
| `studioId` | Permanent prototype identity, allocated on creation and retained through rename, move, archive, and restore. |
| `ownerContributorId` | Permanent contributor identity matching the contributor folder. Moving files cannot silently change ownership. |
| `title` | Required display title. |
| `created` | Optional `YYYY-MM-DD` date. Creation fills it in. |
| `systemId` | Required installed prototype-system identity, or `null` for no system (custom styling). Creation writes the selected value. Missing assignments fail validation; changing the default affects future prototypes. |
| `rebuild` | Optional pending migration: `targetSystemId` is an installed ID or `null`; `sourcePrototypeId` is the original prototype’s permanent ID. Current `systemId` remains the runtime boundary until migration. |
| `order` | Relative file and folder paths placed first within their folder, in sequence. |
| `archivedBySystemId` | System ID that archived this prototype; used to offer restoration only for work archived together. |
| `systemMissing` | `{ systemId, label }` for a deleted assigned system. Preserve source and assignment. System-consuming views and publication wait for a rebuild; independent artifacts remain readable locally. Remove this field after migrating code and assignment together. |
| `status` | `active` or `archived`. Omission means active. |
| `cover` | The file its gallery card shows: `"auto"` (the first view or screen in navigation order; creation writes it), a view's or screen's permanent ID (picked with **Use as cover** on the file's menu), or `null` for no cover. See [Covers](#covers). |
| `share` | What a link to it shows when it's shared on a chat app or social site: `"auto"` (a picture of its cover, or of its first view without one; omission means the same), a view's or screen's permanent ID, the path of a PNG or JPEG in its folder (best at 1200 × 630), or `null` for the studio's card. See [Share images](#share-images). |

Remaining artifacts sort alphabetically, files before folders. Use `order` to reorder, rather than renaming files.

Moving, renaming, or deleting an artifact must update its `order` entries. The app performs these updates for its own operations.

Invalid metadata skips the prototype with a local warning and fails the production build.

The prototype is the ownership and organization container. Its assigned system supplies product context and a runtime toolkit. Each file type explicitly declares whether it consumes that toolkit; see [artifact system dependencies](../../context/file-types.md#prototype-and-system-dependencies). Documents, diagrams and canvas scenes remain independently readable, while embedded views resolve their own availability. Source repair never requires a runnable system.

With `systemId: null`, views start from browser colors and a system font, without registered system tokens or components. Use local components, CSS Modules, shared utilities, and React. System imports remain outside this prototype's runtime boundary. Layout utilities without system tokens remain available; style colors, typography, and spacing in local CSS. This is distinct from an invalid system ID, which fails validation.

`pnpm new "Prototype Name"` assigns the studio default. Use `--system <source-key>` to choose another installed prototype system, or `--no-system` for custom styling.

The first available artifact in navigation order opens by default, including artifacts inside folders. Helpers and disabled file types are excluded. An empty prototype shows an empty state.

Contributor details come from `contributors/<key>.json`.

Gallery cards prefer the contributor's optional `avatar`, a relative image path inside `public/`, and otherwise use their registered `github` username to load a profile photo. Public avatar paths respect the site's base path and work offline. Initials appear while an image loads or if no image is available. GitHub photo loading is optional and requires no authentication. [Studio configuration](../../context/config.md#local-roles-and-contributors) owns profile validation.

Deleting a prototype moves its folder to the Trash and shows a confirmation toast. From the Prototypes index, deletion preserves the current page and filters. From an open prototype, it returns to the Prototypes index.

## Covers

A gallery card shows its prototype's cover, the file `cover` resolves to ([`src/platform/core/cover.ts`](../../core/cover.ts)), as `ItemCover` draws it ([`src/platform/app/items/ItemCover.tsx`](../../app/items/ItemCover.tsx)): laid out at the prototype's first screen width and cropped to the card, showing the top of the page. A person picks or removes it from a file's menu; an agent edits `cover` in `meta.json`. Only a file whose type says how it is pictured can be a cover (`cover` in its `type.ts`, [File types](../../context/file-types.md#covers)): a view, for one. A picked file that's gone falls back to `"auto"`, and the build warns. Without a `cover` field, a card shows its icon tile, as before.

A view's cover is shown as a picture, taken once and kept, so the gallery costs what its images do instead of booting a page for every card ([`covers.ts`](../../node/lib/covers.ts) says which pictures are wanted, [`cover-pictures.ts`](../../node/lib/cover-pictures.ts) takes and keeps them). Each picture is named by a key, a fingerprint of what it's drawn from: the prototype's folder, its system, the app's styles, the page's address and size, and how pictures are taken (`COVER_RECIPE`). The manifest's `covers` lists the pictures there are, by the file each is of, and a card whose key isn't there draws its page live until one is taken. Pictures are taken in a browser, on the view's own page once it reports it has drawn and has settled, in light and dark:

- The dev server takes a cover again a few seconds after its files change ([`vite-covers-plugin.js`](../../node/build/vite-covers-plugin.js)).
- `pnpm studio covers` takes the ones missing against a running studio, `--all` takes every one again (after a change a key doesn't follow, such as a component the view imports from elsewhere), and `--keys` prints the keys cards want.
- Pictures sit outside the working tree (`node_modules/.cache/studio-covers/`), are served at `<base>covers/`, and the build copies the ones the manifest names into `dist/covers/`.
- A module that keeps files outside Git keeps them for everyone (`ModuleBuild.covers`): the build fetches the ones it wants, and a picture taken here is saved there.

A module's section asks for pictures of its own items' files the same way (`covers` from `ModuleBuild.manifest`) and shows them with `useCoverPicture` and `CoverPicture` from `#studio/ui`.

A screen's cover stays live: it shows a page of the studio itself, which no folder stands for. A live cover mounts only near the screen and lets go well off it, plays its entrance for a moment, then holds still until the pointer is on it. Cards inside an embedded page (a screen of the gallery) draw no live covers, so a gallery never shows itself inside itself.

## Share images

A link to a prototype, to any of its files, or to a module section's item (`/<section>/<id>`) shows that item's own title and picture when it's shared ([`src/platform/core/share.ts`](../../core/share.ts)). The published site is one app, and a crawler doesn't run it, so the build writes a copy of the app's page for each of those addresses, as `<address>.html` (`dist/prototypes/<id>.html`, `dist/prototypes/<id>/artifacts/<id>.html`), with the item's card in its head ([`vite-social-metadata-plugin.js`](../../node/build/vite-social-metadata-plugin.js)). A person who opens one gets the app as before. Each system's page (`/systems/<id>`) gets its name the same way, with the studio's card. The studio's card is `share` in `studio.config.json` ([Publishing](../../context/publishing.md#social-link-previews)).

`share` in `meta.json` picks the picture. A picture of a view is taken like a cover and kept with them: at the item's first screen width, at the card's shape (1200 × 630), in light mode, under a key that changes with what it's drawn from, so the dev server and `pnpm studio covers` take it when it's missing and a module that keeps covers (`ModuleBuild.covers`) keeps it for everyone. The build copies the ones its pages name into `dist/share/`. A screen (a page of the studio itself, which a cover can be) is taken from that page, in light mode, and follows the screen file and the app's shell. An image in the folder is copied there as it is. A link whose picture hasn't been taken yet shows the studio's card.

A module draws its items' own share pictures with `shares` from `ModuleBuild.manifest`, for items whose `share` is `"auto"`, at the page and size it asks for (`search` opens the view with settings in its address).

## Frames

How much of the studio is around a page is its frame, decided in one place ([`src/platform/app/shell/frame.tsx`](../../app/shell/frame.tsx)):

- `studio`: the rail, and each section's navigation in a column beside the page. For building.
- `immersive`: the page gets the whole window. A small bar floats at the top left, in the phone top bar's order so each control stays where it was: the logo (Home), a menu of places named after the current one, the section's navigation if it has one, search, and last **Exit immersive**, where the top bar has **Immersive**. Each control is there only where it helps: no search on a page that shows the search itself (Home, `useOwnSearch` in `src/platform/app/shell/pageSearch.ts`), and Exit immersive only where switching is offered (below). Inside an item (a prototype, a module section's item), as a design tool opens one file, the item is all there is: a step back up to its section's index, and a button for the item's navigation; the step up is offered only where the section's address is a page of its own (`src/platform/app/shell/places.ts` asks the router), so a Manual page, whose section only opens its first page, keeps the menu of places instead. Deeper than a place the bar settles to the logo, so the work has the window: shortly after a page opens, and a moment after the pointer leaves it. It opens the instant the pointer comes back or on a keyboard focus (a mouse click's focus doesn't hold it), and stays open while a menu it opened is, or the navigation is showing; on a touch screen a tap on the logo opens it, and a tap on the page or a few seconds settle it. It animates to its contents' measured width, so the motion starts when it's asked for. It always has its surface and a hairline edge; over the work (deeper than a place) it stays raised with a shadow, so it never blends into a prototype, and on Home and an index it rests flat and rises when pointed at, focused or open. For viewing: people meet the work first and the studio second.
- `downloaded`: a downloaded prototype, its navigation and nothing else, since there's no studio to come back to.
- `alone`: the page and nothing of the studio, for another site to show inside a page of its own. It's only ever asked for in the address (`?studio-frame=alone`), and it's for looking: a canvas opened this way can't be edited. A view that saves as it's used reads the same parameter to leave its file as it is.

`studio.config.json` declares the frame, for a local studio and for the published site (`frame`, validated by `frameProblems` in `src/platform/core/config.ts`; new studios declare `{ "local": "studio", "published": "immersive" }`), and Studio settings changes it. A link is only an address: every link opens as the studio declares, so nothing about framing is ever in one, except a view's full-screen address (below), which is a link to the view as it's meant to be met. On the published site the declaration is the whole answer, so visitors aren't asked. In a local studio a person switches an item's frame for the rest of the visit, in that tab, with **Immersive** on the rail (on a phone, the top bar's last button) or the bar's **Exit immersive**, offered only deeper than a place (an item, or a page of a section): Home and a section's index are where you choose what to open, and keep the declared frame. The choice is kept in session storage, and a page embedded in another (a screen on a canvas) never takes it. A screen asks for a frame in its address (`?studio-frame=`, `src/platform/app/shell/scenes.ts`).

`App.tsx` draws the rail or the bar by the frame (`MainNav.tsx`, `ImmersiveBar.tsx`), and the section navigation (`SectionNav.tsx`) sits by `useSectionNav`'s mode (`appPrefs.ts`): a column beside the page in the studio frame, a panel floating beside the page (below the bar, inset from the window's edges) in the immersive frame, and a sheet over the page on a phone. It's never taken out of the tree, so the open view stays mounted when the frame changes.

### Navigation and full screen

Wherever there's somewhere to go, the navigation shows beside the page, in either frame: an item's parts (a prototype's files, a visual project's visuals), a system's pages, the Manual's chapters. Minimal is for the places (Home, a section's index), where the bar's menu of places is the navigation. The navigation button (the rail's, the bar's, or ⌘;) hides and shows it, and the choice is remembered on that browser, the same in both frames. With it hidden, the immersive bar settles to the logo and the page has the window.

Full screen belongs to a view, not to a kind of item. A view opens full screen, with the navigation hidden until asked for, in two cases:

- **It's its item's only part** (`onePart` on `SectionNav`, from `PrototypeNav.tsx`): with nothing to move between, the navigation would only take room.
- **Its full-screen address** (`…/artifacts/<id>/full-screen`, `router.tsx`, read by `places.ts`): the same view, opened immersive in any studio, to drop people straight into it. The prototype's menu offers it for the open view as **Copy full-screen link**, beside **Copy link**, so one prototype can be shared both ways: its ordinary link shows the work and the thinking around it, and the full-screen link shows only the view.

Showing the navigation in a view opened full screen lasts while you stay in that item, without changing what's remembered. On a phone the navigation is a sheet over the page, so it opens only when asked for, and following a link in it closes it. Immersive, every page starts below the bar, by `--studio-bar-room` (set by `App.tsx`), except a page that fills the window itself, marked `data-full-bleed`: a view's own page (`PreviewHost.tsx`), which keeps its top left corner clear of controls where it can, a canvas (`Canvas.tsx`), and a system's pages (`SystemsPage.tsx`), whose theme's background reaches under the bar and whose page starts below it by that room. The bar publishes its right edge as `--studio-bar-inset` on the document while it's there, so a full-bleed page can keep its own top left controls beside it: the canvas moves Excalidraw's menu there (`canvas.css`), and it follows the bar as it opens and settles. The canvas draws all its floating controls in the bar's family (the canvas README). A full-bleed page with its own header puts it beside the bar the same way, padding it by the inset.

An immersive view takes the keyboard as it loads, unless something else on the page already has it (`PreviewHost.tsx`), as a page of its own would: its keys work without a click first, and a key counts as the visitor's first touch, which browsers ask for before a page may play sound.

## Links and renaming

`/prototypes/<prototype-id>` redirects to the first available artifact’s permanent address in navigation order, replacing the entry in browser history. An empty prototype remains at its prototype address. `/prototypes/<prototype-id>/artifacts/<artifact-id>` opens a specific artifact within that prototype. Source mode uses `?mode=source`. IDs come from source metadata described in [Resource identity](../../context/maintainers/resource-identity.md). There are no readable-route compatibility aliases.

Navigation names and hierarchy remain a reflection of the files and folders. They are independent of the public URL.

Changing the title in the app also renames the prototype folder to its slug. Direct title changes should do the same unless requested otherwise.

Renaming preserves permanent shared URLs and all resource IDs. Relative document links survive a prototype-folder rename. File moves still affect source dependencies; permanent routes do not replace reference repair.

The app repairs internal references when files or folders are renamed or moved: local literal imports and exports, literal view navigation paths, Markdown link destinations, and canvas element links. Moving a source file also rebases its relative references. Prototype renaming retains permanent browser links. The menu's Rename and Duplicate are also `pnpm studio rename|duplicate <prototype folder>`, which run the same code and ownership check (`ownedPrototype` in `src/platform/node/build/files/policy.js`) as the dev server's routes. Duplication remaps copied permanent links to fresh prototype and artifact IDs. Both preserve applicable filesystem reference repair.

These transformations are supplied by installed [source reference adapters](../../context/file-types.md#source-reference-adapters). Supporting CSS URLs and imports participate too. New formats supply an adapter rather than requiring central file-operation branches.

File moves publish the completed inventory and follow the open artifact once. Exact move and relinking writes suppress stale Vite module entries that would reload the document. Retained refresh boundaries update in place. Other rewritten artifacts refresh through their loader, and subsequent code edits retain normal HMR. The loader keeps cached modules for unchanged files when its inventory changes. Reordering keeps the currently displayed index artifact and its navigation selection, while changing the opening artifact for the next visit. A brief toast confirms when references were updated.

While the dev server is running, the same repair follows unambiguous filesystem renames in prototypes owned by the current contributor or maintained section items. It recognizes unique filesystem identities; copies, deleted targets, cross-prototype moves, and ambiguous replacements are not guessed. The currently open artifact follows a detected move. Repairs never change another prototype or an external URL.

Moves made while the server is stopped, dynamically assembled paths, and incoming links from other prototypes still need an agent to update and verify them. Keep the server running while organizing files when automatic repair is wanted.

Navigate with the public `@module/prototypes` library, never by importing TanStack Router. `Link` (`<Link to="app/main">`) and `useNavigate` (`const navigate = useNavigate(); navigate('app/main')`) take a prototype-relative path such as `app/main` and go to its permanent URL; a target that starts with `/` is used as given. `usePrototypeArtifactHref` returns the URL for a path when you need the string, and `useIsPrototypeArtifact` tells whether a path is the file being shown. `useSearchParams` returns the query string of the address the view was opened at, so a shared link such as `…/artifacts/<id>?seed=42` can open a view with those settings; it reads the view's address, not the preview frame's. These are available in rendered views and their embeds. Source paths remain subject to the existing literal-path repair; do not construct them dynamically if automatic repair is needed. A `Link` whose path does not resolve renders inert in place, outlined in development, and the console names the path; the rest of the view still renders.

## Duplication and system rebuilds

The local **Duplicate** action is available for your own personal prototypes and for Admins managing another contributor’s prototypes. The copy stays in the original contributor’s folder. It gives the prototype and each navigable artifact a fresh ID, remaps copied permanent references inside that copy, copies files into a new folder, resets the creation date, makes an archived source's copy active, and rewrites self-address links in Markdown and canvas files. Relative imports and links stay local to the copy. Symbolic links are rejected; Git metadata, node_modules, and trash folders are excluded.

A different selected system records the target system ID in `rebuild.targetSystemId` and the original prototype ID in `rebuild.sourcePrototypeId`. Agent inspection resolves the current source path. It retains the source's explicit `systemId` so its copied implementation can still run. The confirmation explains that reconstruction is required. The sidebar supplies a copyable agent prompt; there is no automatic agent dispatch.

To finish, migrate code and the `systemId` value together, verify the build and rendered artifacts, then remove `rebuild`. Pending targets prevent removing that system through the studio CLI. Assignment has no in-place switching action in the app; direct code owners can still change metadata while migrating their implementation.

## Lo-fi mode

An opening `/** @lofi */` comment draws that view in grayscale with handwritten type. Its components and behavior remain unchanged.

Remove the comment for normal appearance. A folder named `lofi` has no special behavior. Local wireframes can also use custom components without this mode.

## Dependency boundaries

Prototype runtime code may depend on its own files, its assigned system's runtime components, assets, and declared library entries, `#studio/runtime`, independent shared utilities, React and React DOM (the only packages Studio supplies to every prototype), and enabled public module libraries. Icons and other libraries come from the assigned system's declared library entries, and navigation from `@module/prototypes`. A direct import of `lucide-react`, `@tanstack/react-router`, or any other package is an error in `pnpm check` and the development and build import guard. System documentation adapters are outside runtime code.

Public module libraries are accessed through `@module/<id>` only. Private platform implementation, another prototype, and another system are outside this boundary. An enabled module must declare a public library before it can be reused this way.

These requirements apply to indirect and type-only dependencies. Dynamic imports use literal paths so checks can resolve them. Shared utilities cannot depend on prototypes, systems, or private platform code. Shared runtime helpers use `#studio/runtime`; `@/lib/utils` and `@/lib/portal` are obsolete. External package access follows [System libraries and dependencies](../systems/context/libraries.md); installed root packages are not automatically available.

Prototype styles use Tailwind classes or CSS Modules with local selectors. Plain CSS imports, `:global`, and CSS `@import` are not supported in prototype code. Assigned system tokens follow the [system styling contract](../systems/README.md#theme).

## Archiving and deployment

Archiving applies to a whole prototype. `meta.json.status: "archived"` keeps it available locally and excludes it and its files from production discovery and bundling. Omission or `active` restores publication eligibility. Unknown values fail validation.

Archived prototype menus offer only Restore and Delete to their owner or section maintainers. This applies to index cards, list rows, navigation menus, and header context menus. Other contributors see no actions menu. Restore before renaming, duplicating, or using module actions; double-click renaming is unavailable while archived.

Individual artifacts and folders have no separate archival status. Organizing them into a folder does not exclude them from publication. The build warns when active content links to an excluded prototype; a published viewer cannot open that target.

`src/platform/core/archive.ts` defines exclusion, and the manifest and production globs apply it. The [archiving rule](skills/organize-prototype/SKILL.md) owns the agent's choice and verification workflow.

## Download

Locally, **Download** in a prototype's **…** menu, or `pnpm studio download <prototype folder>` for agents, saves it as one HTML file that opens in a browser without Studio, for someone who can't reach a published site. `node/download.js` runs the production build with only that prototype (`STUDIO_DOWNLOAD`, applied by `forDeploy` in `src/platform/core/archive.ts`) and folds the script, styles, and manifest into the page. The app finds the embedded manifest (`src/platform/app/data/downloaded.ts`), so it uses hash URLs, opens on the prototype, and leaves out the rail, Copy link, and the system link. Views, documents, diagrams and canvases render through the same viewer as the published site. Files a prototype fetches at run time, such as from `public/`, are not included.

## Validation

Module checks enforce runtime dependency boundaries through `src/platform/node/lib/scope.js` and validate prototype styles. Manifest checks validate metadata and artifact structure. These checks do not enforce every agent operating instruction.

The [build-prototype skill](skills/build-prototype/SKILL.md) requires verification before committing. The [Asset Guard](../../context/assets.md#asset-guard) owns the staged-file size limit.

## Gallery system filter

`/prototypes?system=<id>` filters the gallery by the resolved system assignment. An icon-only **Filters** button alongside search and the view toggle opens a popover with the System selector. A dot indicates an active filter, and the accessible label includes the filter count. Choose **All systems** in the popover to clear it while preserving search. Title and contributor search (`q`) combines with the system filter and preserves it when typing or clearing search. Archived prototypes remain in their separate gallery section; the system overview counts and previews only active prototypes.

## Implementation files

The Prototypes module: the gallery at `/prototypes`, and the viewer every prototype, module artifact and system context section opens in. Required. The prototypes themselves are in `src/prototypes/<person>/<id>/`, which are your content.

- `module.ts`, `app.tsx`: who it is, its rail button, the `/prototypes` route, its front-page block, and its palette entries. A prototype opens through the platform's artifact routes (`src/platform/app/router.tsx`).
- `gallery/`: the gallery, a prototype's card, and the New prototype dialog (browser).
- `viewer/`: a prototype's layout, navigation and file tree, its menus and dialogs (browser). Source editing uses the [shared platform editor](../../context/maintainers/source.md).
- `src/platform/app/source/ArtifactSource.tsx`: adapts prototype and system context access to the shared editor.
- `node/create.js`: `pnpm new`, and what the New prototype button runs (Node).
- `node/download.js`: a prototype as one HTML file, for **Download** (Node).

Agent contract: `src/platform/modules/prototypes/skills/build-prototype/SKILL.md`.

Navigation uses the platform `FileTree` with Prototypes-owned creation and permission policy. System selection and paths use the public [application system services](../../context/system-services.md).

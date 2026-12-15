---
studioId: qptsyxrm8nedzj9p
title: Field Guide
---

# Rua dos Azulejos — Field Guide

A street of tiled Lisbon facades, five centuries of them, where visitors can pull a tile off a wall to look at it up close and add a house of their own, with its tile and facade made by Google's models.

It began as a smaller idea, kept here as Restoration: a 2-to-3-minute game of cleaning, mending and finishing one weathered facade, ending in a keepsake card. This guide holds the research behind both.

---

## 1. Portuguese Azulejo Traditions & Methods

The word *azulejo* comes from the Arabic *az-zulayj* ("small polished stone"), not *azul* (blue). Over five centuries, Portugal turned glazed ceramic into an architectural language: cooling walls, shedding Atlantic rain, reflecting sunlight, and turning ordinary city streets into open-air galleries. Since **Lei n.º 79/2017** (growing out of the **SOS Azulejo** movement), removing facade tiles in Portugal requires a municipal license.

Reading an azulejo facade means looking at three things together: **the module** (the repeating grid unit), **the technique & glaze surface** (flat tin glaze, stencil edge, or molded relief), and **the palette** (which almost always dates the wall).

| Tradition | Era & Place | Technique | Visual & Tactile Signature | Role in Prototype |
| --- | --- | --- | --- | --- |
| **Hispano-Moresque (*Corda seca* & *Aresta*)** | Late 15th–16th c. · Sintra Palace | Raised clay ridges (*aresta*) or greasy manganese-linseed lines (*corda seca*) keep colored glazes separate during firing. | Crisp geometric cells, honey ochre, emerald green, cobalt, manganese brown; recessed channels trap soot deeply. | Inspires polychrome relief geometry & directional sheen. |
| **17th-c. *Padrão* & *Ponta de Diamante*** | 1600–1690 · Lisbon workshops | *Majólica* (freehand painting on opaque white tin glaze) or molded *relevo* diamond facets; 2×2 to 12×12 repeating "carpets" (*tapetes*) with borders (*cercaduras*). | Faceted trompe-l'oeil relief or repeating polychrome medallions; beveled edges catch Atlantic light. | **Alfama · Ponta de Diamante** (faceted emerald relief). |
| **Baroque *Azul e Branco*** | c. 1690–1750 · *Ciclo dos Mestres* | Cobalt oxide brushed onto tin-white glaze at high fire (*grande fogo*). | Luminous blue tonal depth inspired by Chinese porcelain and Delftware. | Informs cobalt pigment & brush glazing feel. |
| **Pombaline (*Padrão Pombalino*)** | 1755–1800 · Baixa & Real Fábrica do Rato | Serialized, modular pattern tiles designed for speed and coherence while rebuilding Lisbon after the 1755 earthquake. | Rational radial stars, diagonal lattices, cobalt + manganese + pale yellow on warm ivory glaze. | **Rua da Bica · Pombaline Star** (default daily facade). |
| **19th-c. Facade (*Estampilha* & *Meio-Relevo*)** | 1840–1910 · Viúva Lamego, Sant'Anna, Constância, Sacavém | Oiled-paper stencils (*estampilha*) over white glaze, or mechanical metal-mold pressing (*relevo*), popularized through Lisbon–Brazil urban exchange. | Crisp stencil edges, botanical rosettes (*camélias*), deep blues, ochres, and sculpted leaf reliefs covering entire residential streets. | **Lapa · Estampilha Camélia** & **Intendente · Viúva Lamego**. |
| **20th-c. Modernist** | 1950s–1970s · Maria Keil, Lisbon Metro, Av. Infante Santo | Industrial satin/gloss ceramic glazes composed in bold abstract geometric modules. | Intersecting diagonals, half-discs, cerulean and slate rhythms turning transit walls into public art. | **Avenida · Maria Keil Modernist**. |

### Real Lisbon Conservation Science (Why Our Tools Are What They Are)

Real Portuguese conservator-restorers fight four enemies on Lisbon facades: **urban soot**, **Atlantic salt air (*eflorescência*)**, **damp moss/lichen in lime joints**, and **past repairs done with hard Portland cement** (which traps moisture and spalls neighboring glazes).

Our game borrows authentic conservator methods instead of pressure-washer tropes:

1. **Dry soft brush** — lifts loose street soot and dust on the first pass.
2. **Damp cellulose sponge** — works out stubborn mineral stains, salt bloom, and moss across 2–3 gentle passes, bringing back the wet ceramic glaze sheen.
3. **Breathable lime mortar (*argamassa de cal*)** — seals hairline cracks cleanly.
4. **Honest tile repainting** — replaces a spalled tile (where rough terracotta *tardoz* shows through) by carrying the module's symmetry across the gap.
5. **Curatorial judgment** — peeling weathered street paste-ups or deciding which bit of Lisbon street art belongs on the wall.

---

## 2. Ecosystem Research: Google AI Studio & Creative Lab Experiments

This experiment is designed to feel native to the ecosystem of public, highly visual interactive work coming out of Google AI Studio and Google Creative Lab — specifically matching the craft bar of **Google AI Studio's 2026 Builder Passport (`ai.studio/wrapped`)** alongside tactile web experiments like **Chrome Music Lab**, **Quick, Draw!**, and **Google Flow Music** artist tools.

### Patterns That Make Those Experiments Stick

- **Physical-object metaphor:** Builder Passport turns abstract developer telemetry into a collectible, stampable travel document ("Should we make a physical version?"). Here, the facade + conservation report becomes a **Lisbon Conservation Passport Stamp**.
- **Zero-friction entry straight to the gesture:** No onboarding wall or login gate. You land directly on a dirty, tangible tiled wall; the very first drag produces sound, texture lift, and visible glaze shine.
- **Sensory feedback carries the emotion:** Procedural Web Audio (dry bristle friction, wet sponge squeak, harmonic ceramic chimes as tiles clear, mortar spread, paper tear, rubber stamp thud) plus subtle mobile haptics turn a browser canvas into a physical craft table.
- **Real numbers, spoken playfully:** Never fake metrics. Show exact tiles cleaned, passes made, cracks sealed with lime mortar, paste-ups kept or peeled, and actual restoration time.
- **Built-in shareable keepsake:** Ends in a clean before-and-after wipe, an auto-captured restoration timelapse (no screen-recording needed), and a one-click downloadable **Restoration Stamp Card** sized cleanly for X.

---

## 3. Prototype Views in This Folder

- **[Street](./street.tsx)** — A street of five historic facades. Pull out a tile to inspect it in 3D, or add a house of your own. Houses you add are kept: details in `_houses/`, pictures in `hosted-media/houses/`.
- **[Evolution](./evolution.excalidraw)** — A canvas of the three major iterations, side by side, with what led from each to the next.
- **[Tile Wall](./tile-wall.tsx)** — The iteration between Restoration and Street: a 3D facade of tiles you can pull out, turn and remix. Kept as it was, in `_tile-wall/`.
- **[Restoration](./restoration.tsx)** — The playable phone-first & desktop-ready interactive prototype covering all four stages (*Clean → Mend → Decide → Reveal & Keepsake Card*) across 5 historically-grounded Lisbon facades.
- **[Tile Atlas](./tile-atlas.tsx)** — Interactive reference bench for inspecting the 5 Portuguese tile traditions side-by-side (single tile vs. 2×2 module vs. full wall repeat, movable Atlantic sunlight angle to inspect relief vs. flat maiolica glaze, and mineral pigment swatches).

---

## 4. What We Will Need When Connecting Gemini Models (`TASK-208`)

**Street already uses Google's models.** Adding a house paints a tile and photographs the finished house with `Nano Banana 3`, and writes the title and note with `Gemini 3.8 Flash`. The code is in `_functions/` and runs only in a local studio, with a key in `.env.local`.

**Restoration** still runs entirely in the browser. Every facade uses a clean `FacadeSpec` structure, so these ideas can be added to it as functions. Publishing any of them needs hosted functions with spending limits:

1. **Daily Facade Generation (`Gemini 4 Neon` — server/cron once per day)**
   - Generates a fresh Lisbon street name, historical era/technique metadata, and a clean repeating tile SVG module (`2×2` or `1×1`) for that day's shared facade.
   - *Cost profile:* 1 call per day cached in Cloudflare KV / R2 — negligible spend regardless of visitor count.
2. **Weathering & Paste-Up Layers (`Nano Banana 3` — once per day's facade)**
   - Generates separate transparent PNG/WebP layers over the clean SVG facade: soot/salt grime map, crack overlay, and generic Lisbon wheatpaste posters/stencils.
   - *Note:* Paid Gemini API key required (`TASK-208`). Cleaning itself still runs purely on-device via Canvas compositing so play stays instant (60fps) and free per player.
3. **Missing-Tile Symmetry Check (`Gemini 4 Neon` — on demand during Stage 2)**
   - Takes the player's hand-painted replacement tile next to its neighbors and returns a playful 1-line conservator's note + continuity match check (e.g., *"Cobalt diagonals carry through cleanly — kiln-ready"*).
   - *Guardrail:* Per-visitor rate limit + daily budget cap in the Cloudflare Worker.
4. **Optional Golden-Hour Street Pullback (`Gemini Omni Flash`)**
   - Recorded showpiece or passcode-gated mode that pulls back from the finished facade into a golden-hour Lisbon street clip with ambient tram audio.

---

## 5. Open Feel Questions to Test Next

- Does the **2-layer resistance** (soft brush clears soot fast, damp sponge takes 2–3 passes on salt/moss) feel satisfying on a phone touchscreen at 390px, or should the sponge radius be slightly wider for thumb sweeps?
- Should **Stage 2 (Mend)** allow painting the missing tile with a subtle symmetric mirror toggle (4-way rotational symmetry like real *padrão* stencils) so anyone can make a surprisingly handsome replacement tile in 10 seconds?
- In **Stage 4 (Reveal)**, does the **Lisbon Restoration Stamp** card hit the playful, collectible tone of the AI Studio Builder Passport, or should we lean even further into passport stamps & street collection progress?

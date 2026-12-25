---
title: Provider
description: How a host tells UADS which link to use between pages and where popups attach.
source: UADS's own.
---

## When to use

A site needs none: links are anchors and popups attach to `document.body`. A host that routes pages itself or themes only part of the page wraps its pages in `UadsProvider` once, at the top: Studio's itspatmorgan.com prototype passes the prototype's `Link` and Studio's portal container (`usePortalContainer` from `#studio/runtime`), so the shell moves between the prototype's pages and tooltips, glosses and the dialog a figure opens stay inside the theme.

Components read the host with `useLink` and `usePortal`; nothing in UADS imports from Studio.

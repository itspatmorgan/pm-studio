---
title: Visuals
description: Make images for your site, posts and articles from your design system, compare versions and export them.
order: 4.7
module: visuals
toc: true
---

## What is a visual?

A **visual** is an image your agent draws in code at an exact size, such as a link preview or an article's cover. It uses your design system's real components, so it stays in step with your product and stays sharp at any size.

Visuals live in the prototype they're for, beside its views, documents and canvases. A site's link previews are in the site's prototype, and its owner and the Admins make and change them.

To make one:

1. In a prototype's navigation, choose **Visual** from the "+" beside **Artifacts**.
2. Give it a name and a format, and a visual type if one fits.
3. Ask your agent to draw it.

Visuals is on in a new studio. An Admin can turn it off in **Studio settings**.

## Review versions

A visual is a folder of **versions**: the stops along the way to where it is now. Its page shows one, with all of them along the bottom, newest first. Select one to see it full size. Point at the note marker on a version to read the feedback it was made from. Once there are many, fold the ones you're done with, or choose **Fold older**. Drag the panel taller for bigger thumbnails, or fold it away to give the visual more room.

Tell your agent what you think of a version, in the conversation. It makes the next one and keeps the gist of what you said as its note, so anyone can see how the work got there. The version you reviewed stays as it was.

The newest version is **current**: it's the one on the visual's card and wherever the visual is linked. To go back to an older one, open it and choose **Make current**, or ask your agent.

**Compare**, on the version showing, puts it beside the one before. To compare it with another, right-click that one. The same menu adds a version to a canvas beside other work. **←** and **→** step between versions, and **Esc** stops comparing.

## Adjust one by hand

Some versions have **adjustments** on the right: sliders and choices for that drawing, such as how many lines it has or the paper it's on. The picture changes as you drag, and nothing is saved until you say so:

- **Reset** goes back to the version as it's saved.
- **Save** keeps your changes in this version, where your agent and every export use them.
- **Save as v05** (or whatever number comes next) puts them in a new version and leaves this one alone.

A dot on a version's card means it has changes you haven't saved. They stay while the tab is open, so you can look at another version and come back. **⌘Z** undoes and **⇧⌘Z** redoes.

Ask your agent for the ones you want, such as "let me adjust how heavy the lines are".

## Put one to use

Making a version current never changes your site or product by itself. When you want it there, choose **Put to use** on its page, or in its menu on Overview. That copies a prompt for your agent to do the work.

A globe then marks the version that's live, and the visual's page says where. It can be older than the current one while you explore, so you can always see what's public beside what you're working on.

## Export

On a prototype's Overview, select the visuals you want with the checkbox on a card, or ⌘A for all. Then choose:

- **Download**, for one file or a zip of several. Nothing is kept in the studio.
- **Save to Media**, to keep the files with the prototype for everyone with access to the repository. This needs [Media](/documentation/manual/media).

A visual's menu, a version's menu and the buttons on a visual's page offer the same.

Choose the file type, sizes and themes, and the dialog lists every file before anything is drawn. **WebP** is the smallest, **JPEG** opens anywhere, and **PNG** is lossless but larger. **2×** has twice the pixels, for sharp screens. Files are compressed for the web, with no metadata kept.

Saved files are on the prototype's [Media](/documentation/manual/media) page, under Overview, to download or delete. One whose version has been redrawn since is **Out of date** there. Open what it's from in its menu and save it again to bring it up to date.

Exporting works in the studio on your computer, not on the published site. It draws with Chrome. If you don't have it, run `pnpm studio covers --browser` to get a small browser.

## Visual types

A **visual type** is a kind of visual you make again and again, such as a project card or a link preview. It sets the formats a visual can take, says what you get and where it goes once you use it, and tells your agent how to make a good one. Choose one in **New visual** to see what you get.

Visuals comes with six. You can add your own, or change how one of these is made, in your design system. Each type is a skill there, and prototypes that use the system follow it. Tell your agent:

> Make our event banner a visual type. Base it on the versions we're using.

A visual doesn't need a type. A one-off image or a new idea can have none, and take any format. One visual can also come in several formats, such as an article's cover as a wide picture and as a social post. Ask your agent to add one, then switch between them beside its version.

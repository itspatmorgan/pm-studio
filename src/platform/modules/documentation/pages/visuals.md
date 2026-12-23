---
title: Visuals
description: Make brand and marketing visuals in projects, review their versions, and feature the best on the front page.
order: 4.6
module: visuals
toc: true
---

## Projects and visuals

Visuals keeps a studio's brand and marketing images: project cards, product scenes, illustrations, article covers, films. Each **project** is a folder of visuals at its own address under **Visuals** in the rail, made by its maintainers. A **visual** is a view drawn at a named format, such as a share card or a board tile, so it looks the same on a board, in a peek, on a website and in an export.

A visual is a folder of **versions**. Point at part of the version on stage, with your agent's element selector or annotations, and your agent refines that version. Write a direction or ask for another idea, and your agent starts the next version, so the earlier ones stay for comparison. A pick or a rejected version is settled: changes to it start a new version.

To start a project, choose **New project** on the Visuals page and give it a name, a line and a system. To add a visual, choose **New visual** from the "+" in a project's navigation. Give it a name and a format, and a visual type if it's one of the kinds you make often, then ask your agent to draw it.

## Visual types

A **visual type** is a kind of visual you make again and again, such as a project card or a link preview. It sets the formats a visual can be drawn at and says what you get, where it goes once you pick it, and how to make it. That's a skill, which your agent finds and follows whenever it makes a visual of that type.

Visuals comes with a set of visual types. Follow the link in the line at the top of the Visuals page to see them, grouped by what they're for. Each shows an example, what it is and its sizes. **Copy prompt** gives you a prompt to start from, and **View skill** opens the skill your agent follows. A visual's type, under its name, links to the same place. Each visual type is a skill in `src/modules/visuals/skills/`. To change one, edit its skill. To make a new one, add a skill. An Admin can choose **Edit skill** on an open skill, or **New visual type**, to copy a prompt for their agent.

A design system can make a visual type its own way. Give the system a skill with the type's name, such as `skills/project-card/SKILL.md`, and projects that use that system follow it instead. Visual types shows which systems do this, with a link to each one's skill.

A visual doesn't need a type. A one-off image or a new idea can have none, and take any format. When you notice you keep making the same kind of thing, ask your agent to make it a visual type: it writes the skill from the versions you picked and the directions you gave.

## Review versions

A version's page shows it on a stage, with the project's versions in a panel below, newest first. Use the keys while you review:

- **P** picks the version on stage. A visual has one pick, so picking another puts the old one back in the running.
- **X** rejects it, and **U** puts it back in the running.
- **← and →** step to a newer or older version, skipping rejected ones, and stop at the newest and the oldest.
- **C** compares the version on stage with another one, side by side. **Esc** stops comparing.
- **Add direction**, under the version on stage, or **D**, writes a direction: a note on what the next version should change from the one you're looking at. Once written, the button shows it. It's saved with that version, where your agent reads it. **Copy prompt** (⌘↵) saves it too and copies a prompt for your agent to make the next version from it.

A visual that plays in steps has a playback bar under it: play, pause or replay it (**Space**), or choose a step to jump to it. The step's caption is beside them, since the words are used with the picture wherever it goes, but the bar and the caption aren't part of the picture.

The filters above the panel show the versions in the running, the pick, or the rejected ones. Picks, rejections and directions save into each version's own file, so your agent sees them too.

The project's **Overview** shows every visual at its pick, side by side, so you can judge the set together.

## See what's live

A globe marks the version that's live, the one your site shows now, and the visual's page says where. It can be older than your pick while you explore, so you can always see what's public beside what you're working on. A visual has at most one live version, and it stays as it shipped.

When you want a new pick on your site, choose **Put to use** on its page, or in its menu on Overview. That copies a prompt for your agent to do the work and move the live mark. Picking a version never changes your site by itself.

## Films

A film is a visual too: a **Reel** shows a whole project in about half a minute, and a **Demo clip** shows one feature in a short square video for a post. Ask your agent for either. With Film on, it goes in three stages, each a version on the visual's page for you to pick, reject or give direction before the next is made:

- **Storyboard**: every shot in order, with its length and what happens. Click a shot to see it large, and use the arrow keys to go through them.
- **Rough cut**: a small, choppy video, for its pace.
- **Final**: the film. Point at it for its controls, which include sound and full screen. **Download** gives you the film.

While you're working, a film stays on your computer. **Save to cloud** keeps a stage the way it keeps a picture, and it then plays for everyone, including in the published studio. If you change the film afterwards, it says **Changed since** until you save it again.

## Put a version on a canvas

Right-click a version and choose **Add to canvas** to place it on one of the project's canvases, drawn whole at its format, for a review with others.

## Export

A visual can be drawn at more than one format, such as an article's art as a wide tile and as a social post. Its page then shows each format beside its size; choose one, or press F, to see the visual at that size. Ask your agent for another format of a visual, and it adds one its visual type uses.

Select the visuals to export on a project's Overview: the checkbox on a card, ⌘- or shift-click, or ⌘A for all (Escape clears). A bar appears with what to do with them, each visual at the version its card shows:

- **Download** draws them and downloads them to your computer: one file, or a zip of several. Nothing is kept in the studio.
- **Save to cloud** draws them the same way and keeps them with the project, in the cloud for everyone with access to the repository. Needs Media on, and the project's maintainers can save to it.

A visual's menu and a version's right-click menu offer the same two for that one, and two buttons in a visual's header do the same for the version you're looking at. The cloud button also says where that version stands: a plain cloud when it isn't saved, a tick when it is, and a dot when it has changed since it was saved, as when you edit a version in place instead of making a new one. Click it to save again.

Each opens the Export dialog. Choose the file type, sizes and themes at the top; below them it lists every file they make before anything is drawn, by name and size in pixels (one for each format a visual is drawn at), and, when saving, says how many replace a file already saved. **WebP** is the smallest file, **JPEG** opens anywhere, and **PNG** is lossless but larger. Each is compressed for the web, with no metadata kept. Tick **1×**, **2×** or both for the size (1× is the format's exact size; 2× has twice the pixels, for sharp screens), and the light theme, the dark or both. Your choices are remembered in your browser.

Saved files are listed on the project's **Exports** page, under Overview, one to a row: the visual and version each was drawn from, its format and size in pixels, its file type and theme, its weight, when it was saved, and whether it's in the cloud. Sort by visual, weight or date. A file whose version has been redrawn since says **Changed since**, and **Changed since** above the table shows only those. Select files as you select visuals on Overview (a checkbox, shift-click, ⌘A) to download them (several come as one zip) or remove them. To bring a changed file up to date, choose **Open source version** from the file's menu and save it to the cloud again there. **Show saved files** on a visual's menu on Overview opens the page showing only that visual's files.

Export works in the studio on your computer, not on the published site, and saved exports aren't part of the published site.

## Feature on the front page

An Admin chooses what the front page features. Choose **Add to Featured** from a visual's menu in its project's Overview, and its pick joins the board under the search. On the board, right-click a tile to move it earlier or later, or to remove it. Select a tile to open its peek, and choose **Edit** to change what the peek says.

The board's list is `src/visuals/featured.json`. A published site carries it, so a website can show the same board.

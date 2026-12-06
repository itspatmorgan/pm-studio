---
title: Visuals
description: Make brand and marketing visuals in projects, review their versions, and feature the best on the front page.
order: 4.6
module: visuals
toc: true
---

## Projects and visuals

Visuals keeps a studio's brand and marketing images: project cards, case study scenes, article art, identity work. Each **project** is a folder of visuals at its own address under **Visuals** in the rail, made by its maintainers. A **visual** is a view drawn at a named format, such as a share card or a board tile, so it looks the same on a board, in a peek, on a website and in an export.

A visual is a folder of **versions**. Point at part of the version on stage, with your agent's element selector or annotations, and your agent refines that version. Write a direction or ask for another idea, and your agent starts the next version, so the earlier ones stay for comparison. A pick or a rejected version is settled: changes to it start a new version.

To start a project, choose **New project** on the Visuals page and give it a name, a line and a system. To add a visual, choose **New visual** from the "+" in a project's navigation. Give it a name, its kind and a format that kind uses, then ask your agent to draw it.

The kinds of visual a studio makes are its own. They're listed in `src/visuals/families.json`, which a studio's Admins change.

## Review versions

A version's page shows it on a stage, with the project's versions in a panel below, newest first. Use the keys while you review:

- **P** picks the version on stage. A visual has one pick, so picking another puts the old one back in the running.
- **X** rejects it, and **U** puts it back in the running.
- **← and →** step to a newer or older version.
- **C** compares the version on stage with another one, side by side. **Esc** stops comparing.
- **D** writes a direction: a note on what the next version should change. **Save and copy prompt** (⌘↵) saves the note and copies a prompt for your agent to make the next version from it.

The filters above the panel show the versions in the running, the pick, or the rejected ones. Picks, rejections and directions save into each version's own file, so your agent sees them too.

The project's **Overview** shows every visual at its pick, side by side, so you can judge the set together.

## Put a version on a canvas

Right-click a version and choose **Add to canvas** to place it on one of the project's canvases, drawn whole at its format, for a review with others.

## Export

Select the visuals to export on a project's Overview: the checkbox on a card, ⌘- or shift-click, or ⌘A for all (Escape clears). A bar appears with what to do with them, each visual at the version its card shows:

- **Download** draws them as PNG files at their format's exact size, such as 1200 × 630 for a share card, and downloads them to your computer: one PNG, or a zip of several. Nothing is kept in the studio.
- **Save to project** draws them the same way and keeps them with the project, in the cloud for everyone with access to the repository. Needs Media on, and the project's maintainers can save to it.

**Export options**, beside them, sets the size (1×, 2× or both) and theme (light, dark or both); it's remembered in your browser. A visual's menu and a version's right-click menu offer the same two actions for that one.

Saved files are listed on the project's **Exports** page, under Overview, with the version each was drawn from, its size and theme, and whether it's in the cloud. A file whose version has been redrawn since says **Changed since**; choose **Save again** on its menu to draw it from the version as it is now. A card or version saved to the project shows a cloud beside its name.

Export works in the studio on your computer, not on the published site, and saved exports aren't part of the published site.

## Feature on the front page

An Admin chooses what the front page features. Choose **Add to Featured** from a visual's menu in its project's Overview, and its pick joins the board under the search. On the board, right-click a tile to move it earlier or later, or to remove it. Select a tile to open its peek, and choose **Edit** to change what the peek says.

The board's list is `src/visuals/featured.json`. A published site carries it, so a website can show the same board.

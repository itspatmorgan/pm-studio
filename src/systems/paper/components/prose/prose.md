---
title: Prose
description: How anything that reads like an article is set, type and width together.
---

## When to use

Put an essay, a letter or a note in `Prose`. It’s for words read from top to bottom. A case study isn’t one, since it’s looked at as much as it’s read, and neither is a line under a title or beside a figure.

## The setting

Words are in Newsreader at 21px, 19px on a phone, in a column 38rem wide. That’s about 70 characters to a line, where reading is easy. The width is the token `--prose`, and `Prose` takes it by itself, so never set a width or a size around it.

It takes plain HTML, as Markdown makes it: headings, lists, quotes, code, tables, rules, films and pictures. Don’t add classes to any of it. If something looks wrong, it’s fixed here, for everything.

Pictures, films, code and tables are as wide as the words. A list’s marks hang outside them where there’s room. Use `Plate` for a picture, and its caption is set as any figure’s is. Photos that should be wider go between two runs of `Prose`, as they do on About.

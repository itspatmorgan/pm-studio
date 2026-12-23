---
title: Case study
description: A point at a time, each with the product doing it.
---

## When to use

Use `CaseStudyPage` for the page and a `Slide` for each point: a title, one line at most, and a demo from the kit. The words and demos are the live site’s, and only their setting is Paper’s: the headline and the space between points are every section’s, and the frame and shadow around a demo are in `styles/stages.css`, which Design Studio’s page shares.

Use `CaseStudyRow` where a page gathers case studies, as Work does, under a title block naming the company (`CompanyName`, its logo and name), one row for each of its case studies: a row of slides running off the right edge, what it is first, then the hero and each point with its demo, headline and line. Any slide, or View as slideshow, opens the case study over the page as a show from that point. A sideways scroll goes a slide at a time. The row sits an opening under its block, a section under the row before it; the page leaves a part apart before the next company's block. Each demo is drawn at a laptop's width and scaled to its frame, and made only as it nears the screen. The first slide's card plays over and over like the demos after it, resting a while on its last frame. A demo draws no words of its own here: the slide tells the story. Its steps' progress shows beside the slide's number, and in the show the segments are the rule under the picture, and each step's narration and pause are in the bar at the foot (the kit's `TourHost`) with the slide's number and the way on, so the bar on top is only the slide's words and close. On a phone held sideways the words and the controls stand beside the picture, which gets the full height.

# Design

Paper is for a site read by design directors at teams that care about craft. It should feel like a well-made journal about making things: philosophical, technical and quiet, with something to pick up on every page.

## Two inks on two stocks

| Part | On paper | At night |
| --- | --- | --- |
| Page | `--background` #faf8f4 | #110d0a |
| Words | `--foreground` #1b1510 | #f4eee4 |
| Drawings | `--pen` #4a3726, brown | #dccbad, sand |
| Sand, as a surface | `--stock` #dccbad | #cebb9a |

Sand is a second stock of paper. On paper it’s only ever a surface, since a thin line of it is lost. At night it does the drawing, and as a surface it’s a step darker, because a large light area glows on black. The two are one color to the eye.

Use sand for the one thing that’s picked out: the job you’re on, the choice that’s made, the button under the pointer, the portrait’s ground. Don’t color a whole section with it.

## Type

Newsreader, the serif, is the voice: what's read as writing. Titles and names, the line under a page's title, a letter or essay, captions, and the running head, whose every entry (Email me too) reads as one line of places. Geist, the sans, is the apparatus: what labels, describes or works something. A project's description beside its name, buttons and toggles, dates, counts and figures. When unsure, ask whether it would be read aloud as part of the story (Newsreader) or glanced at to use (Geist). Titles are light and tight, and large enough to lead without filling the screen. Write in sentence case.

Every page opens with a [page title](../components/page-title/page-title.md), at one size: 80px, with one 24px line under it, in roman a shade lighter (italic is hard to read at length, so it's kept for short captions). Inside a page there are three more sizes of Newsreader, 48px for a headline, 24px for a name and 20px for a name in a list, and three of Geist, 17px to introduce, 15px to describe and 14px for dates and controls. They’re class names in [Type](../components/type/type.md). If something needs a size between two of these, use the nearer one.

Two faces and two tones do the work inside a page: Newsreader in ink names things (24px for a thing, 20px for one in a list or under a picture), and Geist in the muted tone says when, as what, and what it is (15px to describe, 14px for when). A card or a row that's a link from end to end underlines its name under the pointer, since the whole thing says it's a link.

What a pointer lifts off the page is one of two things, both on the page's paper and hairline: a label naming it in a line of Newsreader, or a card with a note (and a picture, if there is one) that casts the page's hatched shadow. [Tooltip](../components/tooltip/tooltip.md) has both, and Gloss and the running head use them. A card is as wide as its longest line, never wider.

## Drawing

Line work, square corners and hairlines, as in a technical drawing. Every hairline is `--line`, and what stands off the page casts one [hatched shadow](../components/hatch/hatch.md). Textures are hatches, and each has [one meaning](../components/hatch/hatch.md). Crop marks go on one drawing to a page.

Texture is for what's worth looking at, so go easy on it. One picture casts one hatched shadow, under the thing to read, and none if what holds it casts its own. Small pictures in a row cast none: the shadows add up as you browse. The dot grid is for open paper. Fade it out toward whatever sits on it (`corners`), and leave it off where only a thin strip would show around a window, since that reads as a border.

## Figures

Show the thing and let it be used where it stands. A figure is as good as its caption: small, italic, on the left, naming what’s on screen as it changes. Its controls sit on the same line. Nothing says “drag” or “click”.

A moving figure runs only while it’s on screen. With less motion asked for it shows the finished drawing.

## Space

One column, `--sheet`, on every page. Words that read like an article have their own, `--prose`, which comes with [Prose](../components/prose/prose.md). The space above what’s in a section, `--section`, is the same as below it, and it’s the space above a page’s title too, down to the top of its capitals. The things in one are `--item` apart, two thirds as much, so a wider gap always means something new begins. Where each thing carries a lot (a project with its pictures, a writing column that ends in a list), they're `--apart`, wider than a section's space, since the section's bar, not its space, is what says a new part begins. Under a page’s title it’s `--opening`, which the title brings itself. On a phone the first thing under a section’s bar sits `--under` it, closer than `--section`, so the bar and what it names are seen together; from 768px the two are the same. A page title there follows the phone’s width, so it breaks in the same places on each. Inside a thing it’s 40px to a closer look and 16px to a caption.

Text fills the column it’s in and wraps where the column ends. Don’t give a line its own maximum width, balance a description into short even lines, or add a breakpoint measured to fit one sentence: each breaks somewhere no one expects as soon as the words or the window change. Change the column instead. Only headings are balanced.

Everything in a row hangs from one line: the top of a name’s capitals is level with the top of its figure. A name stays beside a figure taller than itself as the page goes by, so the paper around it is never empty. Leave room rather than adding a rule or a box.

## Links and controls

A link is always underlined, and there’s one underline. A row in a list or a card that’s a link from end to end shows it under the pointer. One [black button](../components/button/button.md) to a section, and everything else that’s pressed is outlined and turns to sand. The keyboard’s place is a 2px line in the pen’s color, set once for the whole system in `theme.css`.

## Words

Say what it is and stop. Real work, numbers and names only. He builds things; he doesn’t “code” them. One link to each thing.

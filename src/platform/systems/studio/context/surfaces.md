# Surfaces

Every piece of Studio's chrome (the rail, a phone's top bar, the immersive bar, navigation panels and sheets, menus, the palette, dialogs, a canvas's floating controls, status chips) is drawn from one system, so each reads as part of one family in light and dark. The utilities live in `src/platform/app/styles.css`; a stylesheet that can't use them (the canvas's `canvas.css`, which themes Excalidraw) restates the same recipe and points here.

## Background says what it is

- **Navigation** is the sidebar color wherever it sits: docked on an edge, floating as the immersive bar, or opened over the page as a panel or sheet.
- **A choice** (a menu, a select, the palette, a dialog, an action bar for a selection) is the popover color.
- **A label** (a tooltip) is the foreground color, inverted, and has no edge.

## Elevation says where it sits

| Level | Utility | Edge | Shadow | Used by |
| --- | --- | --- | --- | --- |
| Docked | `surface-docked` | `border-sidebar-border` on the side it shares with the page | none | the rail, a phone's top bar, a section's navigation column, the phone sheet |
| Floating | `surface-floating` (sidebar at 90%, `backdrop-blur-xs`) | hairline ring, `ring-foreground/10` | none at rest; `shadow-md` raised over the work | the immersive bar, canvas controls, the canvas save chip, "Opening page" |
| Over chrome | `surface-panel` (navigation) or `surface-overlay` (choices) | the same hairline | `shadow-lg` | the immersive navigation panel; menus, selects, context menus, dialogs, the palette's results |

Floating chrome rests flat where nothing is under it (Home, an index) and is raised over the work (inside an item, or while it's being used). What opens from chrome is a level above it, so a menu from a raised bar never sits on the same plane. In dark mode shadows barely show, so height reads from color: the sidebar and popover colors are lighter than the page. The hairline is a ring, never a border, so it adds nothing to a control's size.

## Shape is the surface's own

- A bar of controls is `rounded-full`, and its controls are round (`rounded-full`, 36px in a 44px bar).
- A panel, a dialog or the palette is `rounded-xl`; a menu is `rounded-lg`, its rows `rounded-md`.
- Docked chrome has no radius; its controls are `rounded-md` squares, matching the navigation rows beside them.
- Floating chrome keeps 12px from the window's edges.

## States

On any chrome surface, hover tints a control with the foreground at 5% and a current or pressed control at 10% (`bg-sidebar-foreground/5`, `/10`; `--chrome-hover` on a canvas). A canvas's selected tool keeps its primary tint, since it's a tool's state rather than navigation.

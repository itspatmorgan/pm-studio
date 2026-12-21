# Paper

The design system for the new itspatmorgan.com: two inks, two stocks of paper, and figures made to be used. It replaces the [Website](../website/README.md) system for new work on the site, which stays as the record of the site as it is now.

- [Design](context/design.md): what the brand stands for, and the rules that follow.
- [How the site is made](context/making.md): what this system, the Visuals project and the prototype each hold.
- `components/`: the parts of a page, and the figures.
- `styles/theme.css`: the inks, stocks, type and spacing. The kit's tokens load first, since the products' demos need them.
- `assets/`: Newsreader (OFL), the portrait and the signature. `assets/hosted-media/` holds the street and the pattern stills, kept by [Media](../../modules/media/README.md).

`@itspatmorgan/kit` is installed from the site's repository at the commit the Website system keeps a copy of in its `kit/`. Don't move the pin: when Paper becomes UADS it takes its own copy of the kit and drops the pin, so nothing in the studio installs from the site.

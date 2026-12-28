import type { SystemSpec } from '#studio/system';

// Website: itspatmorgan.com's tokens, type, icons, and motion, the record of the site as deployed on 2026-12-21.
export default {
  status: "active",
  role: 'prototype',
  label: "Website (old)",
  themeClass: 'website-theme',
  styling: 'tailwind',
  cssFitting: 'fit',
  colorModes: ['light', 'dark'],
  screens: [
    { name: 'Desktop', width: 1440 },
    { name: 'Tablet', width: 768 },
    { name: 'Phone', width: 390 },
  ],
  docs: 'warn',
  stories: false,
  libraries: [
    {
      "kind": "source",
      "id": "tailwind",
      "label": "Tailwind CSS",
      "description": "Styling utilities and theme integration, supplied by Studio",
      "docs": "https://tailwindcss.com/docs"
    },
    {
      "kind": "source",
      "id": "shadcn",
      "label": "shadcn/ui",
      "description": "Button and Badge, via itspatmorgan.com's copies, and the Tabs and Tooltip kept from the starter",
      "docs": "https://ui.shadcn.com/docs",
      "components": ["button", "badge", "tabs", "tooltip"]
    },
    {
      "kind": "source",
      "id": "itspatmorgan-com",
      "label": "itspatmorgan.com",
      "description": "The site's own components, demos, and styles, ported from its repository",
      "docs": "https://github.com/itspatmorgan/itspatmorgan.com",
      "components": ["site-shell", "button", "badge", "logo", "pixel-wave-text", "print-photo", "project-card", "article-list-item", "kind-words", "section-header", "media-row", "newsletter-card", "contact-links", "studio-feed", "link-card"]
    },
    {
      "kind": "package",
      "id": "itspatmorgan-kit",
      "label": "itspatmorgan.com kit",
      "package": "@itspatmorgan/kit",
      "description": "The site's shared package, kept in kit/ as the site ran it: theme hooks, the case study scene player, the case study and Design Studio demos, and the pattern engine that draws article art",
      "docs": "https://github.com/itspatmorgan/itspatmorgan.com/tree/9507900e779c815fb3a1e1787a3752dc1231679b/packages/kit",
      "components": ["theme-hooks", "pattern-engine", "case-study", "sublime", "query-builder", "expansion", "design-studio", "studio-case"]
    },
    {
      "kind": "package",
      "id": "base-ui",
      "label": "Base UI",
      "package": "@base-ui/react",
      "description": "Accessible component behavior",
      "docs": "https://base-ui.com/react/overview/quick-start"
    },
    {
      "kind": "package",
      "id": "hugeicons",
      "label": "Hugeicons",
      "package": "@hugeicons/react",
      "description": "Icon renderer and the free icon set, the site's only icon library",
      "entry": "libraries/icons.ts",
      "docs": "https://hugeicons.com/docs/integrations/react/quick-start",
      "assets": [
        "icons"
      ]
    },
    {
      "kind": "package",
      "id": "motion",
      "label": "Motion",
      "package": "motion",
      "description": "Animation for interactive pieces such as Pixel Wave",
      "entry": "libraries/motion.ts",
      "docs": "https://motion.dev/docs"
    },
    {
      "kind": "package",
      "id": "html-to-image",
      "label": "html-to-image",
      "package": "html-to-image",
      "description": "Image export for generators such as Pattern Engine",
      "entry": "libraries/html-to-image.ts",
      "docs": "https://github.com/bubkoo/html-to-image#readme"
    },
    {
      "kind": "package",
      "id": "geist",
      "label": "Geist",
      "package": "@fontsource-variable/geist",
      "description": "Body and heading typeface",
      "docs": "https://fontsource.org/fonts/geist",
      "assets": [
        "fonts"
      ]
    },
    {
      "kind": "package",
      "id": "geist-mono",
      "label": "Geist Mono",
      "package": "@fontsource-variable/geist-mono",
      "description": "Monospace typeface for labels and code",
      "docs": "https://fontsource.org/fonts/geist-mono",
      "assets": [
        "fonts"
      ]
    }
  ],
  origin: null,
  studioId: "v4576ka1mbpbqdp1",
  renameReview: [],
} satisfies SystemSpec;

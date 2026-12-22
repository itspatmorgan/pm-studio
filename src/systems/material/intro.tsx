import type { SystemIntro } from '#studio/system';

export default {
  summary: "Google's Material 3, from its published tokens: color, type, shape and motion, with a few core components to build on.",
  overview: {
    starter: false,
    guidance: 'What each foundation is for, how a prototype sets its own colors, and what has been built so far.',
    code: 'Button, Icon button, Icon, Tabs, Checkbox, Switch and Text field, at the sizes Google publishes, in Google Sans with Material Symbols.',
    curation: {
      stage: 'components',
      summary: 'A baseline for explorations in Material 3. Foundations are complete; components are added when a prototype needs one.',
      nextStep: 'Add the next component a prototype asks for, such as Slider, Card or Dialog.',
      sources: [
        { label: 'Material Design 3', url: 'https://m3.material.io' },
        { label: 'Material Web', url: 'https://github.com/material-components/material-web' },
      ],
      record: 'foundations.md',
      prototypeId: 'fjyyzgfcb0h6dd6e',
    },
  },
} satisfies SystemIntro;

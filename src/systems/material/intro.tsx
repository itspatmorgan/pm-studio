import { type ReactNode, useState } from 'react';
import type { SystemIntro } from '#studio/system';
import { Button } from './components/button';
import { Checkbox } from './components/checkbox';
import { Chip } from './components/chip';
import { IconButton } from './components/icon-button';
import { LinearProgress } from './components/linear-progress';
import { Scheme } from './components/scheme';
import { Slider } from './components/slider';
import { Snackbar } from './components/snackbar';
import { Switch } from './components/switch';
import { cn } from './libraries/class-names';

function Section({ title, about, children }: { title: string; about: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-title-large">{title}</h2>
        <p className="max-w-160 text-body-medium text-on-surface-variant">{about}</p>
      </div>
      {children}
    </section>
  );
}

// Each block is a role with its pair as the text on it, and the tone of each in the role's palette.
const ACCENTS = [
  { name: 'Primary', role: 'bg-primary text-on-primary', container: 'bg-primary-container text-on-primary-container' },
  { name: 'Secondary', role: 'bg-secondary text-on-secondary', container: 'bg-secondary-container text-on-secondary-container' },
  { name: 'Tertiary', role: 'bg-tertiary text-on-tertiary', container: 'bg-tertiary-container text-on-tertiary-container' },
  { name: 'Error', role: 'bg-error text-on-error', container: 'bg-error-container text-on-error-container' },
];
const TONES = { light: { role: 'Tone 40, text 100', container: 'Tone 90, text 10' }, dark: { role: 'Tone 80, text 20', container: 'Tone 30, text 90' } };
const SURFACES = [
  { name: 'Lowest', fill: 'bg-surface-container-lowest' },
  { name: 'Low', fill: 'bg-surface-container-low' },
  { name: 'Container', fill: 'bg-surface-container' },
  { name: 'High', fill: 'bg-surface-container-high' },
  { name: 'Highest', fill: 'bg-surface-container-highest' },
];

function Roles({ mode }: { mode: 'light' | 'dark' }) {
  return (
    <Scheme mode={mode}>
      <div className="flex min-w-0 flex-col gap-3 rounded-xl border border-outline-variant bg-surface p-4 text-on-surface">
        <h3 className="text-title-small">{mode === 'light' ? 'Light' : 'Dark'}</h3>
        <div className="grid grid-cols-2 gap-2">
          {ACCENTS.map(({ name, role, container }) => (
            <div key={name} className="overflow-hidden rounded-md">
              <p className={cn('flex h-16 flex-col justify-between px-3 py-2 text-label-large', role)}>
                {name}
                <span className="text-body-small">{TONES[mode].role}</span>
              </p>
              <p className={cn('flex h-14 flex-col justify-between px-3 py-2 text-label-medium', container)}>
                Container
                <span className="text-body-small">{TONES[mode].container}</span>
              </p>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-[1fr_1fr_1.3fr_1fr_1.2fr] overflow-hidden rounded-md border border-outline-variant">
          {SURFACES.map(({ name, fill }) => (
            <p key={name} className={cn('flex h-14 items-end px-1.5 py-2 text-label-small', fill)}>
              {name}
            </p>
          ))}
        </div>
      </div>
    </Scheme>
  );
}

const TYPE = [
  { style: 'text-display-large', name: 'Display large', size: '57 / 64', use: 'Not needed in a prototype yet' },
  { style: 'text-headline-small', name: 'Headline small', size: '24 / 32', use: 'The title of a form' },
  { style: 'text-title-large', name: 'Title large', size: '22 / 28', use: 'The title of a card or sheet' },
  { style: 'text-body-medium', name: 'Body medium', size: '14 / 20', use: 'What a card says' },
  { style: 'text-label-large', name: 'Label large', size: '14 / 20', use: 'Buttons and chips' },
];

const SHAPES = [
  { corner: 'rounded-xs', name: 'Extra small', size: '4px' },
  { corner: 'rounded-sm', name: 'Small', size: '8px' },
  { corner: 'rounded-md', name: 'Medium', size: '12px' },
  { corner: 'rounded-lg', name: 'Large', size: '16px' },
  { corner: 'rounded-xl', name: 'Extra large', size: '28px' },
  { corner: 'rounded-full', name: 'Full', size: 'Round' },
];

const IN_USE = [
  { part: 'Design your house, Next, Copy link', from: 'Button, filled', tokens: 'primary, on-primary' },
  { part: 'The bar along the bottom', from: 'Icon button, Tooltip', tokens: 'surface-container, shadow 3, full corners' },
  { part: 'The form and every card', from: 'Tabs, Switch, Text field', tokens: 'surface-container-low, extra large corners' },
  { part: 'A chosen tile or color', from: 'Icon', tokens: 'primary, on-primary' },
  { part: 'Building a house', from: 'Linear progress, Snackbar', tokens: 'primary, secondary-container, inverse-surface' },
  { part: 'The sound desk', from: 'Slider, Chip, Text field, Scheme', tokens: 'the dark scheme, all day' },
  { part: 'The light on the street', from: 'Scheme', tokens: 'light by day, dark from the blue hour' },
];

function Showcase() {
  return (
    <div className="flex flex-col gap-12">
      <Section title="Color" about="One blue scheme, in light and dark. Each block is a role with its pair as the text on it, and the tones both take from their palette. Every pair passes 4.5 to 1.">
        <div className="grid gap-4 expanded:grid-cols-2">
          <Roles mode="light" />
          <Roles mode="dark" />
        </div>
      </Section>
      <Section title="Type" about="Material's fifteen styles, set in Google Sans. These are the largest, and the ones that do most of the work.">
        <ul className="flex flex-col">
          {TYPE.map(({ style, name, size, use }) => (
            <li key={style} className="flex flex-col gap-x-6 gap-y-1 border-t border-outline-variant py-4 expanded:flex-row expanded:items-baseline">
              <span className={cn('min-w-0 flex-1', style)}>{name}</span>
              <span className="text-body-medium text-on-surface-variant expanded:w-56">{use}</span>
              <span className="text-body-medium text-on-surface-variant tabular-nums expanded:w-14 expanded:text-right">{size}</span>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Shape" about="Corners grow with the thing they belong to, from a text field to a sheet.">
        <ul className="grid grid-cols-3 gap-4 expanded:grid-cols-6">
          {SHAPES.map(({ corner, name, size }) => (
            <li key={corner} className="flex flex-col gap-2">
              <span aria-hidden className={cn('h-20 bg-primary-container', corner)} />
              <span className="text-label-large">{name}</span>
              <span className="-mt-2 text-body-small text-on-surface-variant">{size}</span>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Components" about="Built from Google's measurements for each one. These are live, so try them.">
        <div className="flex flex-col gap-6 rounded-xl bg-surface-container p-6">
          <div className="flex flex-wrap items-center gap-3">
            <Button icon="add">Create</Button>
            <Button variant="tonal">Preview</Button>
            <Button variant="outlined">Share</Button>
            <Button variant="text">Cancel</Button>
            <IconButton icon="info" label="About" />
          </div>
          <Try />
          <LinearProgress value={60} label="An example at 60%" />
          <Snackbar action={{ label: 'Undo', onClick: () => {} }}>House removed</Snackbar>
        </div>
      </Section>
      <Section title="In Rua dos Azulejos" about="Every control on the street is one of these components or reads these tokens. The prototype has no Material colors of its own.">
        <table className="w-full border-collapse text-left text-body-medium">
          <thead>
            <tr className="text-title-small">
              <th className="py-2 pr-4 font-medium">On the street</th>
              <th className="py-2 pr-4 font-medium">Made with</th>
              <th className="py-2 font-medium">Tokens</th>
            </tr>
          </thead>
          <tbody>
            {IN_USE.map(({ part, from, tokens }) => (
              <tr key={part} className="border-t border-outline-variant align-top">
                <td className="py-3 pr-4">{part}</td>
                <td className="py-3 pr-4 text-on-surface-variant">{from}</td>
                <td className="py-3 text-on-surface-variant">{tokens}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>
      <Section title="Where Rua diverges" about="A prototype can leave its system on purpose, where it makes a real difference. These three show most. Foundations has the full list.">
        <div className="flex flex-col gap-4">
          <Divergence
            title="Sliders"
            why="Slimmer, to sit lightly over the street and fit the many on the sound desk."
            material={<Slider aria-label="Material's slider" readOnly value={0.6} className="w-full" />}
            rua={<Slider aria-label="Rua's slider" size="compact" readOnly value={0.6} className="w-full" />}
          />
          <Divergence
            title="The street's bar"
            why="52px tall instead of 64px, so more of the street shows. Its buttons stay 40px."
            material={<Bar className="px-2 py-3" />}
            rua={<Bar className="p-1.5" />}
          />
          <Divergence
            title="Buttons on the photo"
            why="White on a scrim, so the street shows through and Design your house stays the main action."
            material={<Button variant="elevated">Tour the street</Button>}
            rua={
              <span className="rounded-full bg-scrim/60 text-[#fff]">
                <Button variant="text" className="text-inherit">
                  Tour the street
                </Button>
              </span>
            }
          />
        </div>
      </Section>
    </div>
  );
}

function Bar({ className }: { className: string }) {
  return (
    <div className={cn('flex gap-1 rounded-full bg-surface-container-highest shadow-3', className)}>
      <IconButton icon="light_mode" label="Light" />
      <IconButton icon="volume_up" label="Sound" />
    </div>
  );
}

function Divergence({ title, why, material, rua }: { title: string; why: string; material: ReactNode; rua: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 rounded-xl bg-surface-container p-6 expanded:flex-row expanded:items-center expanded:gap-8">
      <div className="flex flex-1 flex-col gap-1">
        <h3 className="text-title-medium">{title}</h3>
        <p className="text-body-medium text-on-surface-variant">{why}</p>
      </div>
      <dl className="grid grid-cols-2 gap-4 expanded:w-80">
        <div className="flex flex-col gap-2">
          <dt className="text-label-large text-on-surface-variant">Material</dt>
          <dd className="flex h-16 items-center">{material}</dd>
        </div>
        <div className="flex flex-col gap-2">
          <dt className="text-label-large text-on-surface-variant">Rua</dt>
          <dd className="flex h-16 items-center">{rua}</dd>
        </div>
      </dl>
    </div>
  );
}

function Try() {
  const [light, setLight] = useState('Day');
  const [volume, setVolume] = useState(0.6);
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
      <div role="group" aria-label="Light" className="flex gap-2">
        {['Day', 'Dusk', 'Night'].map(each => (
          <Chip key={each} selected={each === light} onClick={() => setLight(each)}>
            {each}
          </Chip>
        ))}
      </div>
      <Slider aria-label="Volume" step={0.05} value={volume} onChange={event => setVolume(Number(event.target.value))} className="w-48" />
      <Switch aria-label="Rain" defaultChecked />
      <Checkbox aria-label="Keep it" defaultChecked />
    </div>
  );
}

export default {
  summary: "Google's Material 3 in the blue its own products use: published tokens for color, type, shape and motion, and the components a prototype has needed so far.",
  overview: {
    starter: false,
    guidance: 'What each foundation is for, where every value came from, and how a prototype uses them.',
    code: "Button, Icon button, Icon, Chip, Slider, Switch, Checkbox, Tabs, Text field, Linear progress, Snackbar and Tooltip, at the sizes Google publishes, in Google Sans with Material Symbols. Scheme puts part of a page in light or dark.",
    curation: {
      stage: 'components',
      summary: 'Foundations are complete, in light and dark. Components are added when a prototype needs one.',
      nextStep: 'Add the next component a prototype asks for, such as Card, Dialog or Menu.',
      sources: [
        { label: 'Material Design 3', url: 'https://m3.material.io' },
        { label: 'Material Web', url: 'https://github.com/material-components/material-web' },
        { label: "Chromium's color palettes", url: 'https://source.chromium.org/chromium/chromium/src/+/main:ui/color/ref_color_mixer.cc' },
      ],
      record: 'foundations.md',
      prototypeId: 'fjyyzgfcb0h6dd6e',
    },
  },
  intro: <Showcase />,
} satisfies SystemIntro;

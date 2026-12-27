/** @studio-id q1vhepd46c86xdy1 */
import type { ReactNode } from 'react';
import { Button } from '@/systems/material/components/button';
import { IconButton } from '@/systems/material/components/icon-button';
import { Slider } from '@/systems/material/components/slider';
import { cn } from '@/systems/material/libraries/class-names';
import { SlimSlider } from '../_components/SlimSlider';

const FROM_MATERIAL = [
  { part: 'Design your house, Next, Copy link', from: 'Button, filled', tokens: 'primary, on-primary' },
  { part: 'The bar and its buttons', from: 'Icon button, Tooltip', tokens: 'surface-container, shadow 3, full corners' },
  { part: 'The form and every card', from: 'Tabs, Switch, Text field', tokens: 'surface-container-low, extra large corners' },
  { part: 'A chosen tile or color', from: 'Icon', tokens: 'primary, on-primary' },
  { part: 'Building a house', from: 'Linear progress, Snackbar', tokens: 'primary, secondary-container, inverse-surface' },
  { part: 'The sound desk', from: 'Chip, Text field, Scheme', tokens: 'the dark scheme, all day' },
  { part: 'The light on the street', from: 'Scheme', tokens: 'light by day, dark from the blue hour' },
];

export default function WhereRuaDiverges() {
  return (
    <main className="min-h-screen bg-surface px-6 py-16 text-on-surface expanded:py-24">
      <div className="mx-auto flex max-w-[880px] flex-col gap-16">
        <header className="flex flex-col gap-4">
          <h1 className="text-headline-large">Where Rua diverges</h1>
          <p className="max-w-[640px] text-body-large text-on-surface-variant">
            Rua is built with Material 3, and leaves it in four places. Each time, it’s to keep the street in view and the controls quiet.
          </p>
        </header>

        <section className="flex flex-col gap-4" aria-label="The differences">
          <Difference
            title="Sliders"
            why="A 6px track instead of 16px. It sits lightly over the street, and the sound desk has many in view at once."
            material={<Slider aria-label="Material’s slider" readOnly value={0.6} className="w-full" />}
            rua={<SlimSlider aria-label="Rua’s slider" readOnly value={0.6} className="w-full" />}
          />
          <Difference
            title="The street’s bar"
            why="52px tall instead of 64px, so more of the street shows. Its buttons are still Material’s 40px."
            material={<Bar className="px-2 py-3" />}
            rua={<Bar className="p-1.5" />}
          />
          <Difference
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
          <p className="px-6 text-body-medium text-on-surface-variant">
            The fourth shows only on a phone, where the bar wraps onto two rows so every control stays in reach.
          </p>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="text-title-large">What it takes from Material</h2>
          <p className="max-w-[640px] text-body-medium text-on-surface-variant">
            The rest of the controls are the system’s components and tokens. Rua has no Material colors of its own. The scenery’s colors come from its pictures.
          </p>
          <table className="w-full border-collapse text-left text-body-medium">
            <thead>
              <tr className="text-title-small">
                <th className="py-2 pr-4 font-medium">On the street</th>
                <th className="py-2 pr-4 font-medium">Made with</th>
                <th className="py-2 font-medium">Tokens</th>
              </tr>
            </thead>
            <tbody>
              {FROM_MATERIAL.map(({ part, from, tokens }) => (
                <tr key={part} className="border-t border-outline-variant align-top">
                  <td className="py-3 pr-4">{part}</td>
                  <td className="py-3 pr-4 text-on-surface-variant">{from}</td>
                  <td className="py-3 text-on-surface-variant">{tokens}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </main>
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

function Difference({ title, why, material, rua }: { title: string; why: string; material: ReactNode; rua: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 rounded-xl bg-surface-container p-6 expanded:flex-row expanded:items-center expanded:gap-8">
      <div className="flex flex-1 flex-col gap-1">
        <h2 className="text-title-medium">{title}</h2>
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

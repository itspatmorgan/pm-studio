/** @studio-id q1vhepd46c86xdy1 */
import type { ReactNode } from 'react';
import { Button } from '@/systems/material/components/button';
import { IconButton } from '@/systems/material/components/icon-button';
import { Slider } from '@/systems/material/components/slider';
import { cn } from '@/systems/material/libraries/class-names';
import { SlimSlider } from '../_components/SlimSlider';
import day from '../assets/controls-day.webp';
import night from '../assets/controls-night.webp';

const USES = [
  { place: 'Design your house', how: 'A filled button in primary, the one main action on the street.' },
  { place: 'The bar', how: 'Icon buttons and tooltips, on surface-container with full corners.' },
  { place: 'Cards, sheets and the form', how: 'Tabs, switches and text fields, on surface-container-low with extra large corners.' },
  { place: 'Building a house', how: 'Linear progress while it’s made, and a snackbar when something needs saying.' },
  { place: 'The sound desk', how: 'Chips, sliders and text fields, in the dark scheme at any hour.' },
];

export default function DesignSystem() {
  return (
    <main className="min-h-screen bg-surface px-6 py-16 text-on-surface expanded:py-24">
      <div className="mx-auto flex max-w-[880px] flex-col gap-16">
        <header className="flex flex-col gap-4">
          <h1 className="text-headline-large">Design system</h1>
          <p className="max-w-[640px] text-body-large text-on-surface-variant">
            Rua is mostly a place: pictures, light, weather, sound, and a tile you can hold. The controls are one part of it, and Material 3 is their foundation.
          </p>
        </header>

        <figure className="flex flex-col gap-4">
          <div className="grid gap-4 expanded:grid-cols-2">
            <img src={day} width={1200} height={750} alt="The street by day, with a light bar and a deep blue button" className="w-full rounded-lg" />
            <img src={night} width={1200} height={750} alt="The street at night, with a dark bar and a pale blue button" className="w-full rounded-lg" />
          </div>
          <figcaption className="max-w-[640px] text-body-medium text-on-surface-variant">
            The controls follow the light in Lisbon: Material’s light scheme by day, and its dark one from the blue hour.
          </figcaption>
        </figure>

        <section className="flex flex-col gap-4">
          <h2 className="text-title-large">Where it’s used</h2>
          <dl>
            {USES.map(({ place, how }) => (
              <div key={place} className="flex flex-col gap-1 border-t border-outline-variant py-4 expanded:flex-row expanded:gap-8">
                <dt className="text-title-medium expanded:w-[240px] expanded:shrink-0">{place}</dt>
                <dd className="text-body-medium text-on-surface-variant">{how}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-title-large">Where it diverges</h2>
            <p className="max-w-[640px] text-body-medium text-on-surface-variant">On purpose, to keep the street in view and the controls quiet.</p>
          </div>
          <Difference
            title="Sliders"
            why="A 6px track instead of 16px. It sits lightly over the street, and the sound desk has many in view at once."
            material={<Slider aria-label="Material’s slider" readOnly value={0.6} className="w-full" />}
            rua={<SlimSlider aria-label="Rua’s slider" readOnly value={0.6} className="w-full" />}
          />
          <Difference
            title="The street’s bar"
            why="52px tall instead of 64px, so more of the street shows. On a phone it wraps onto two rows, so every control stays in reach."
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

import type { ComponentProps } from 'react';
import { Slider } from '@/systems/material/components/slider';

/** Material's slider, slimmer than Google makes it: light enough to sit over the street, and to line up in number on
    the sound desk. */
export function SlimSlider(props: Omit<ComponentProps<typeof Slider>, 'track' | 'handle' | 'gap'>) {
  return <Slider {...props} track={6} handle={20} gap={4} />;
}

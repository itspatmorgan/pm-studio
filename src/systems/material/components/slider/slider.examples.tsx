import { useState } from 'react';
import { Icon } from '../icon';
import { Slider } from './slider';

export const Volume = () => {
  const [volume, setVolume] = useState(0.6);
  return (
    <label className="flex items-center gap-3 text-on-surface-variant">
      <Icon name="volume_up" />
      <span className="sr-only">Volume</span>
      <Slider value={volume} step={0.05} onChange={event => setVolume(Number(event.target.value))} className="w-64" />
    </label>
  );
};

export const Compact = () => {
  const [level, setLevel] = useState(-6);
  return (
    <label className="flex items-center gap-3 text-label-medium text-on-surface-variant">
      Level
      <Slider size="compact" value={level} min={-30} max={12} onChange={event => setLevel(Number(event.target.value))} className="w-40" />
      <span className="w-12 text-right text-on-surface tabular-nums">{level} dB</span>
    </label>
  );
};

export const Vertical = () => {
  const [level, setLevel] = useState(0.7);
  return (
    <Slider size="compact" orientation="vertical" aria-label="Level" value={level} step={0.01} onChange={event => setLevel(Number(event.target.value))} />
  );
};

export const Disabled = () => <Slider aria-label="Volume, unavailable" value={0.4} disabled className="w-64" onChange={() => {}} />;

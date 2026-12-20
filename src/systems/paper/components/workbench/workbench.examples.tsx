import { useState } from 'react';
import { sheetOf, type Sheet } from '../ink';
import { Choices, Group, shapes, Sheets, Slider } from '.';

export function Settings() {
  const [shape, setShape] = useState<number>(shapes[0].value);
  const [scale, setScale] = useState(1);
  const [sheet, setSheet] = useState<Sheet['id']>('paper');
  return (
    <div className="w-[19rem] border border-foreground/20 text-[14px]">
      <Group name="Drawing"><Slider name="Scale" value={scale} min={0.5} max={2} rest={1} onChange={setScale} /></Group>
      <Group name="Paper"><Sheets value={sheetOf(sheet, false)} onChange={setSheet} /></Group>
      <Group name="Shape"><Choices name="Shape" value={shape} options={shapes} onChange={setShape} /></Group>
    </div>
  );
}

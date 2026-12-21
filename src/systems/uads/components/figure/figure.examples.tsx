import { useState } from 'react';
import { DividingField } from '../dividing-field';
import { Detail, Details, Figure, Frame, Press, Range } from './figure';

export const WithControls = () => {
  const [at, setAt] = useState(0.6);
  const [seed, setSeed] = useState(31);
  return (
    <Figure
      className="w-full"
      caption={`Subdivision, no. ${seed}`}
      controls={
        <>
          <Range name="Divide" value={at} min={0} max={1} onChange={setAt} />
          <Press onClick={() => setSeed(1 + Math.floor(Math.random() * 998))}>Draw another</Press>
        </>
      }
    >
      <Frame className="h-[320px]"><DividingField fill at={at} seed={seed} /></Frame>
    </Figure>
  );
};

export const CloserLooks = () => (
  <Details>
    {[0.2, 0.5, 1].map(at => (
      <Detail key={at} name={`Divided ${Math.round(at * 100)} percent`}>
        <div className="h-[200px]"><DividingField fill at={at} /></div>
      </Detail>
    ))}
  </Details>
);

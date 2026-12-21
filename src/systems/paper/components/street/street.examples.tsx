import { useState } from 'react';
import { House, Street, Wall } from './index';

export const AtAnHour = () => {
  const [hour, setHour] = useState<number | null>(18.4);
  return <div className="w-full max-w-[773px]"><Street now={12} hour={hour} onHour={setHour} /></div>;
};

export const CloserLooks = () => (
  <div className="grid w-full max-w-[640px] grid-cols-2 gap-5">
    <House />
    <Wall />
  </div>
);

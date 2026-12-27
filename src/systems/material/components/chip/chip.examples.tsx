import { useState } from 'react';
import { Chip } from './chip';

export const PickAny = () => {
  const [picked, setPicked] = useState(['Too loud']);
  return (
    <div role="group" aria-label="What you heard" className="flex flex-wrap gap-2">
      {['Too loud', 'Too quiet', 'Harsh', 'Repeats'].map(name => (
        <Chip
          key={name}
          selected={picked.includes(name)}
          onClick={() => setPicked(picked.includes(name) ? picked.filter(each => each !== name) : [...picked, name])}
        >
          {name}
        </Chip>
      ))}
    </div>
  );
};

export const PickOne = () => {
  const [light, setLight] = useState('Golden hour');
  return (
    <div role="group" aria-label="Light" className="flex flex-wrap gap-2">
      {['Day', 'Golden hour', 'Blue hour', 'Night'].map(name => (
        <Chip key={name} selected={light === name} onClick={() => setLight(name)}>
          {name}
        </Chip>
      ))}
    </div>
  );
};

import { useState } from 'react';
import { Out } from '../type';
import { Button, choice, outlined } from './button';

export const Sizes = () => (
  <div className="flex flex-wrap items-center gap-5">
    <Button href="#subscribe" out>Subscribe <Out /></Button>
    <Button href="#email" size="large">Email me</Button>
  </div>
);

export const Outlined = () => (
  <div className="flex flex-wrap items-center gap-5">
    <button type="button" className={outlined}>Draw another</button>
    <button type="button" disabled className={outlined}>← Newer</button>
  </div>
);

export const Choice = () => {
  const [on, setOn] = useState('Human');
  return (
    <div role="group" aria-label="Reading mode" className="flex w-fit border border-(--line)">
      {['Human', 'Agent'].map(m => <button key={m} type="button" aria-pressed={m === on} onClick={() => setOn(m)} className={`${choice} px-4 not-last:border-r`}>{m}</button>)}
    </div>
  );
};

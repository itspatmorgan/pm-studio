import { Out } from '../type';
import { Button } from './button';

export const Sizes = () => (
  <div className="flex flex-wrap items-center gap-5">
    <Button href="#subscribe" out>Subscribe <Out /></Button>
    <Button href="#email" size="large">Email me</Button>
  </div>
);

import { FeatherFall } from './index';

const Over = ({ at }: { at: number }) => (
  <section className="flex w-full justify-center pt-28">
    <div className="relative h-40 w-64 border border-(--pen)">
      <FeatherFall at={at} />
    </div>
  </section>
);

export const Falling = () => <Over at={3.8} />;
export const Landed = () => <Over at={6} />;
export const ComingApart = () => <Over at={8.2} />;

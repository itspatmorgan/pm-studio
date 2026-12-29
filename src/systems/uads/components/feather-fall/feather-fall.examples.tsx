import { PrintedPortrait } from '../portrait';
import { FeatherFall } from './';

const Over = ({ at }: { at: number }) => (
  <section className="flex w-full justify-center pt-28">
    <div className="relative w-64">
      <div className="border border-(--pen)">
        <PrintedPortrait alt="Patrick Morgan" className="aspect-square" />
      </div>
      <FeatherFall at={at} />
    </div>
  </section>
);

export const Entering = () => <Over at={3.6} />;
export const Landed = () => <Over at={7.4} />;
export const ComingApart = () => <Over at={8.8} />;

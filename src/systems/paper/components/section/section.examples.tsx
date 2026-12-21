import { DividingField } from '../dividing-field';
import { Frame } from '../figure';
import { Item, Section } from './section';

export const WithAnItem = () => (
  <div className="w-full">
    <Section part="example" title="Independent projects" hatch="grid">
      <Item first name="Pattern Engine" figure={<Frame className="h-[260px]"><DividingField fill at={0.6} /></Frame>}>
        A generative art engine I designed and built. It draws an original piece for every essay I publish.
      </Item>
    </Section>
  </div>
);

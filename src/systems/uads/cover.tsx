import { button, outlined } from './components/button';
import { DividingField } from './components/dividing-field';
import { Field } from './components/hatch';
import { Mark } from './components/mark';
import { statement } from './components/type';

// UADS on its card in Systems: a page of Paper, with its rules, its type, a figure and what there is to press.
// The card is a link, so the controls are drawn without one.
export default function Cover() {
  return (
    <div className="grid h-full grid-cols-[232px_1fr] grid-rows-[48px_1fr]">
      <div className="flex items-center border-b border-(--line) pl-7"><Mark className="size-6" framed={false} /></div>
      <Field quiet hatch="diagonal" className="border-b border-l border-(--line)" />
      <div className="flex flex-col justify-between py-7 pr-4 pl-7">
        <p className={`${statement} text-[2.5rem] leading-[1.1]`}>Unknown Arts</p>
        <div className="flex gap-3">
          <span className={button()}>Read</span>
          <span className={`${outlined} h-11!`}>Draw</span>
        </div>
      </div>
      <div className="border-l border-(--line) p-4"><DividingField fill at={0.4} /></div>
    </div>
  );
}

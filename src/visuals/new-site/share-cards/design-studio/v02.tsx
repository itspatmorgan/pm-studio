/** @studio-id 1rf3qsmcgztk9w2m */
import { defineVisual } from '@module/visuals';
import { PatternGround } from '@/systems/uads/components/design-studio';
import { serif } from '@/systems/uads/components/type';
import { PageCard } from '../../_components/PageCard';

// Design Studio's card: its name and headline, and the large drawing its page opens with.
export const visual = defineVisual({ format: 'share-card', type: 'link-preview', status: 'selected' });

export default function Version() {
  return (
    <PageCard
      path="/design-studio"
      name={
        <span className="flex items-center gap-4">
          <svg viewBox="0 0 25.1 24" className="h-6 w-auto" fill="currentColor" aria-hidden="true">
            <path d="M8.914 0H0V24H8.914V0Z" />
            <path d="M11.314 0H13.029C16.211 0 19.264 1.264 21.514 3.515C23.764 5.765 25.029 8.817 25.029 12C25.029 15.183 23.764 18.235 21.514 20.485C19.264 22.736 16.211 24 13.029 24H11.314V0Z" />
          </svg>
          <span className={`${serif} text-[1.875rem] leading-none [text-box:trim-both_cap_alphabetic]`}>Design Studio</span>
        </span>
      }
      title={<>Design with intent.<br />Build with an agent.</>}
      size="text-[4rem]"
      line="An open-source prototype sandbox for designers and product managers who build with agents."
      panel="isolate w-[500px]"
    >
      <PatternGround pattern="harmonograph" seed={522} settings={{ weight: 0.6, ink: 0.85 }} />
    </PageCard>
  );
}

import { PatternArt, PatternCanvas } from '.';
export const Contours = () => (
  <div className="aspect-[1200/630] w-full overflow-hidden rounded-lg border border-border">
    <PatternCanvas pattern="contours" seed={207} label="Contour lines drifting slowly" />
  </div>
);
export const AsciiPlanet = () => (
  <div className="aspect-[1200/630] w-full overflow-hidden rounded-lg border border-border">
    <PatternCanvas pattern="planet" seed={207} mode="ascii" label="A lit globe set in type, turning" />
  </div>
);
export const LightStill = () => (
  <div className="aspect-[1200/630] w-full overflow-hidden rounded-lg border border-border">
    <PatternCanvas pattern="cracks" seed={42} theme="light" motion={false} label="Cracks branching across paper" />
  </div>
);
export const ArticleArt = () => (
  <div className="relative aspect-[1200/630] w-full overflow-hidden rounded-lg border border-border">
    <PatternArt visual={{ pattern: 'contours', seed: 44, settings: { detail: 1.4 } }} />
  </div>
);

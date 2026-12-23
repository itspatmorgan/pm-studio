// @module/visuals: the public library prototypes import. A visual is a view whose module also exports `visual`, made with
// defineVisual: its format, title, and the facts a board or a render needs. Pure values, two layout components, a player and
// useFormat (which reads the view's address through @module/prototypes), so the same entry serves while the module is off
// (off.ts).
export { FORMATS, aspectOf, formatOf, type Format, type FormatId } from './formats';
export { Frame } from './Frame';
export { Stage } from './Stage';
export { Storyboard } from './Storyboard';
export { StoryScenes } from './StoryScenes';
export { defineStory, pickOf, type Moment, type SceneSteps, type Scenes, type Story, type StepsHost } from './story';
export { Video } from './Video';
export { defineVisual, type VisualMeta } from './visual';
export { useFormat } from './useFormat';

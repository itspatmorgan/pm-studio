// The WebGL pattern engine, from @itspatmorgan/kit (itspatmorgan.com's packages/kit/src/pattern-engine/).
// It draws every article's art on the site; Pattern Engine is its editor. The kit is the one copy: change it there
// and move the pin.
export { patterns, patternById, palettes, ART_HEIGHT, createPatternRenderer, DEFAULT_SETTINGS, SHARED_SETTINGS, resolveSettings, settingsFor } from '@itspatmorgan/kit/pattern-engine';
export type { Pattern, Theme, PatternRenderer, RenderMode, RenderStats, Settings, SettingKey, SettingSpec } from '@itspatmorgan/kit/pattern-engine';
export { default as PatternCanvas, type PatternCanvasProps } from '@itspatmorgan/kit/pattern-engine/PatternCanvas';
export { PatternArt } from '@itspatmorgan/kit/pattern-engine/PatternArt';
export { articleVisual, changedSettings, themeFamilies, visualCaption, visualSearch, visualYaml, type PatternVisual } from '@itspatmorgan/kit/pattern-engine/visual';

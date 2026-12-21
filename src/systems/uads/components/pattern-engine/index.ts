// The WebGL pattern engine, from @unknown-arts/kit (kit/src/pattern-engine/).
// It draws every article's art on the site; Pattern Engine is its editor. kit/ is the one copy: change it there.
export { patterns, patternById, palettes, ART_HEIGHT, createPatternRenderer, DEFAULT_SETTINGS, SHARED_SETTINGS, resolveSettings, settingsFor } from '@unknown-arts/kit/pattern-engine';
export type { Pattern, Theme, PatternRenderer, RenderMode, RenderStats, Settings, SettingKey, SettingSpec } from '@unknown-arts/kit/pattern-engine';
export { default as PatternCanvas, type PatternCanvasProps } from '@unknown-arts/kit/pattern-engine/PatternCanvas';
export { PatternArt } from '@unknown-arts/kit/pattern-engine/PatternArt';
export { articleVisual, changedSettings, themeFamilies, visualCaption, visualSearch, visualYaml, type PatternVisual } from '@unknown-arts/kit/pattern-engine/visual';

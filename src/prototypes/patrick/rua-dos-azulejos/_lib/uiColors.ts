// The controls' colors, which StreetApp.module.css sets for each light. A color the page knows as a color fades from one
// value to the next with the sky; an unregistered custom property only jumps. Prototype styles can't register one, so
// it's done here, once.
const COLORS = [
  ['--primary', '#0b57d0'],
  ['--color-on-primary', '#ffffff'],
  ['--color-primary-container', '#d3e3fd'],
  ['--color-on-primary-container', '#041e49'],
  ['--secondary', '#00639b'],
  ['--color-secondary-container', '#c2e7ff'],
  ['--color-on-secondary-container', '#001d35'],
  ['--color-error', '#b3261e'],
  ['--color-on-error', '#ffffff'],
  ['--color-error-container', '#f9dedc'],
  ['--color-on-error-container', '#410e0b'],
  ['--color-surface', '#ffffff'],
  ['--color-surface-container-lowest', '#ffffff'],
  ['--color-surface-container-low', '#f8fafd'],
  ['--color-surface-container', '#f0f4f9'],
  ['--color-surface-container-high', '#e9eef6'],
  ['--color-surface-container-highest', '#dde3ea'],
  ['--color-on-surface', '#1f1f1f'],
  ['--color-on-surface-variant', '#444746'],
  ['--color-outline', '#747775'],
  ['--color-outline-variant', '#c4c7c5'],
  ['--color-inverse-surface', '#303030'],
  ['--color-inverse-on-surface', '#f2f2f2'],
  ['--color-inverse-primary', '#a8c7fa'],
] as const;

export function registerUiColors() {
  if (typeof CSS === 'undefined' || !CSS.registerProperty) return;
  for (const [name, initialValue] of COLORS) {
    try {
      CSS.registerProperty({ name, syntax: '<color>', inherits: true, initialValue });
    } catch {
      // Registered already, by an earlier copy of this view in the same page.
    }
  }
}

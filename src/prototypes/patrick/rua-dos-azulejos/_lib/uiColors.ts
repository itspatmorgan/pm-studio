// The Material 3 system has the controls' colors, light and dark. As the sky changes, the street goes from one to the
// other, and these are the roles its controls use, so each fades with the sky. The browser fades only what it knows is a
// color: an unregistered custom property jumps. Prototype styles can't register one, so it's done here, once.
const ROLES = [
  '--primary',
  '--color-on-primary',
  '--color-primary-container',
  '--color-on-primary-container',
  '--secondary',
  '--color-secondary-container',
  '--color-on-secondary-container',
  '--color-error',
  '--color-on-error',
  '--color-error-container',
  '--color-on-error-container',
  '--color-surface',
  '--color-surface-container-lowest',
  '--color-surface-container-low',
  '--color-surface-container',
  '--color-surface-container-high',
  '--color-surface-container-highest',
  '--color-on-surface',
  '--color-on-surface-variant',
  '--color-outline',
  '--color-outline-variant',
  '--color-inverse-surface',
  '--color-inverse-on-surface',
  '--color-inverse-primary',
];

/** For the element whose controls fade with the sky. */
export const UI_COLOR_FADE = ROLES.map(role => `${role} 700ms var(--ease-standard)`).join(', ');

export function registerUiColors() {
  if (typeof CSS === 'undefined' || !CSS.registerProperty) return;
  for (const name of ROLES) {
    try {
      // Every theme sets its own, so the initial value is never seen.
      CSS.registerProperty({ name, syntax: '<color>', inherits: true, initialValue: 'transparent' });
    } catch {
      // Registered already, by an earlier copy of this view in the same page.
    }
  }
}

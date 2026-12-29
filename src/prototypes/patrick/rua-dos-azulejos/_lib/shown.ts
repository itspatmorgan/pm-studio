/**
 * How much of a layer of light shows on a house (--shown in StreetApp.module.css), as a number the browser can fade. It
 * fades only what it knows is one, and prototype styles can't register it, so it's done here, once.
 */
export function registerShown() {
  if (typeof CSS === 'undefined' || !CSS.registerProperty) return;
  try {
    CSS.registerProperty({ name: '--shown', syntax: '<number>', inherits: false, initialValue: '1' });
  } catch {
    // Registered already, by an earlier copy of this view in the same page.
  }
}

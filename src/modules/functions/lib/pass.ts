// A pass someone was given for a prototype's functions, kept in their browser and sent with each call.
export const PASS_HEADER = 'X-Function-Pass';

const key = (studioId: string) => `studio-pass:${studioId}`;

/** Keeps a pass for this prototype, in place of any other. */
export function keepPass(prototype: { studioId: string }, token: string) {
  try {
    localStorage.setItem(key(prototype.studioId), token);
  } catch {}
}

export function passHeader(prototype: { studioId: string }): Record<string, string> {
  try {
    const token = localStorage.getItem(key(prototype.studioId));
    return token ? { [PASS_HEADER]: token } : {};
  } catch {
    return {};
  }
}

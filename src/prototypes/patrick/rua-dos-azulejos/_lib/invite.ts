// An invite to build houses with Nano Banana on the live site: a link ending in #invite=<token>. It's kept in this
// browser and taken out of the address, so a link copied from there doesn't hand it on.
import { keepPass, passStatus } from '@module/functions';
import meta from '../meta.json';

const HASH = /^#invite=([\w-]{22})$/;

export interface Invite {
  name: string;
  /** Houses it can still build. */
  left: number;
}

export const inviteLink = (address: string, token: string) => `${address}#invite=${token}`;

/** Keeps the invite this page was opened with, if there is one. */
export function openInvite(): boolean {
  try {
    // The street is in a frame of the studio's page, which has the address.
    const page = window.top ?? window;
    const token = HASH.exec(page.location.hash)?.[1];
    if (!token) return false;
    keepPass(meta, token);
    // Past the studio's router, which would open the street again.
    History.prototype.replaceState.call(page.history, page.history.state, '', page.location.pathname + page.location.search);
    return true;
  } catch {
    return false;
  }
}

/** The invite this browser has, or null without one that works. */
export async function readInvite(): Promise<Invite | null> {
  const status = await passStatus(meta);
  return status && { name: status.name, left: status.left.tile ?? 0 };
}

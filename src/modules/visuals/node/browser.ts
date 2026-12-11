import { chromium } from 'playwright';

/** The browser Export and Featured clips draw with. CHROME_PATH, as Lighthouse reads it, names a browser of your own;
 * otherwise Playwright's, which it finds where PLAYWRIGHT_BROWSERS_PATH says (a cloud container's preinstalled one). */
export function launchBrowser() {
  return chromium.launch({ executablePath: process.env.CHROME_PATH || undefined }).catch(error => {
    throw new Error(`No browser to draw with (${(error as Error).message.split('\n')[0]}). Run pnpm exec playwright install chromium, or set CHROME_PATH.`);
  });
}

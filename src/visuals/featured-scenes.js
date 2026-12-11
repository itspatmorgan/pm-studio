// How each featured clip is played: the page it's recorded on, what it's cropped to, and what the pointer does there.
// Keyed by the clip's name in featured.json (/hosted-media/featured/<name>.mp4). The Admins' with featured.json
// (section.owns); recorded by the Visuals module's node/record.ts, which explains the parts.

/** @type {import('../modules/visuals/node/record.ts').Scenes} */
export const scenes = {
  'pattern-engine': {
    href: '/prototypes/vjwrvf5t8z1cbwy3/artifacts/tc3b4fm8y98jv6nx',
    target: page => page.locator('iframe').first(),
    async play(page, pointer, { wait, center }) {
      const view = page.frameLocator('iframe').first();
      const pick = async label => {
        await pointer.click(await center(view.getByLabel('Generator selector')));
        await wait(350);
        await pointer.click(await center(view.getByRole('option', { name: label })), 500);
        await wait(1600);
      };
      await wait(900);
      await pick('Flow field');
      const seed = await center(view.getByTitle('New seed'));
      await pointer.click(seed);
      await wait(1300);
      await pointer.click(seed, 250);
      await wait(1300);
      await pick('Voronoi');
    },
  },
  'pixel-mark': {
    href: '/systems/v4576ka1mbpbqdp1/components/logo',
    target: (page, { example }) => example(page, 'Interaction states'),
    async play(page, pointer, { wait, center, example }) {
      const box = example(page, 'Interaction states');
      const card = label => box.getByText(label, { exact: true }).locator('xpath=preceding-sibling::*[1]');
      await wait(500);
      for (const label of ['Scale', 'Lift', 'Accent']) {
        await pointer.to(await center(card(label)));
        await wait(900);
      }
      await pointer.click(await center(card('Roll').getByRole('button', { name: 'Play' })));
      await wait(1400);
      await pointer.click(await center(card('Entrance').getByRole('button', { name: 'Play' })));
      await wait(1200);
    },
  },
  'pixel-wave': {
    href: '/systems/v4576ka1mbpbqdp1/components/pixel-wave-text',
    target: (page, { example }) => example(page, 'Split flap entrance'),
    async ready(page, { wait, example }) {
      const button = example(page, 'Split flap entrance').getByRole('button', { name: 'Play' });
      await button.waitFor();
      await page.waitForFunction(el => !el.disabled, await button.elementHandle(), { timeout: 15000 });
      await wait(500);
    },
    async play(page, pointer, { wait, center, example }) {
      const box = example(page, 'Split flap entrance');
      await wait(600);
      await pointer.click(await center(box.getByRole('button', { name: 'Play' })));
      await wait(4800);
      const text = await box.locator('p').first().boundingBox();
      if (!text) throw new Error('No pixel wave text to hover');
      await pointer.to({ x: text.x + text.width * 0.15, y: text.y + text.height * 0.3 }, 600);
      await pointer.to({ x: text.x + text.width * 0.85, y: text.y + text.height * 0.3 }, 1600);
      await pointer.to({ x: text.x + text.width * 0.2, y: text.y + text.height * 0.75 }, 1400);
      await wait(600);
    },
  },
};

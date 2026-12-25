// Featured links: the addresses a peek may hold.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isFeaturedLink } from './featured.ts';

test('a peek links to a Studio address or an https URL, never with a query', () => {
  assert.ok(isFeaturedLink('/prototypes/fjyyzgfcb0h6dd6e/artifacts/k7m4p9r2v5w8x3z6'));
  assert.ok(!isFeaturedLink('/prototypes/fjyyzgfcb0h6dd6e/artifacts/k7m4p9r2v5w8x3z6?immersive'));
  assert.ok(isFeaturedLink('/systems/v4576ka1mbpbqdp1/components/logo'));
  assert.ok(isFeaturedLink('https://itspatmorgan.com/writing'));
  assert.ok(!isFeaturedLink('/systems/v4576ka1mbpbqdp1/components/logo?immersive'));
  assert.ok(!isFeaturedLink('/prototypes/fjyyzgfcb0h6dd6e/artifacts/k7m4p9r2v5w8x3z6?immersive=1&x'));
  assert.ok(isFeaturedLink('/prototypes/fjyyzgfcb0h6dd6e'));
  assert.ok(!isFeaturedLink('/prototypes/new-site'));
});

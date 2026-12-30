import assert from 'node:assert/strict';
import { test } from 'node:test';

import { findLanding, type Slot } from './landing.ts';

// f = free hour, x = planned hour, 50 tall each
const slots = (s: string): Slot[] => [...s].map((c, i) => ({ top: i * 50, height: 50, free: c === 'f' }));

test('new stickers land in open hours', () => {
  assert.equal(findLanding(slots('xffxff'), [], 0), 100); // between the first two free hours
  assert.equal(findLanding(slots('xffxff'), [], 150), 250); // below where the user is looking
  assert.equal(findLanding(slots('xffxff'), [100], 0), 250); // that gap already has a sticker
  assert.equal(findLanding(slots('xffx'), [], 900), 100); // nothing below, so go back up
  assert.equal(findLanding(slots('xfx'), [], 0), 75); // only one free hour
  assert.equal(findLanding(slots('xffx'), [100], 0), 100); // no room left, share a gap
  assert.equal(findLanding(slots('xx'), [], 0), null); // fully planned
});

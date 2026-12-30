import assert from 'node:assert/strict';
import { test } from 'node:test';

import { findLanding, stepAside, type Slot } from './landing.ts';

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

test('new stickers never land right on another one', () => {
  const placed: { x: number; y: number }[] = [];
  for (let i = 0; i < 60; i++) placed.push(stepAside({ x: 296, y: 1900 }, placed, 1950));
  placed.forEach((a, i) => {
    assert.ok(a.x > 0 && a.y >= 0 && a.y <= 1950);
    placed.slice(i + 1).forEach((b) => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= 32));
  });
  assert.deepEqual(stepAside({ x: 296, y: 500 }, [], 1950), { x: 296, y: 500 });
});

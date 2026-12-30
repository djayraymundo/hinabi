import assert from 'node:assert/strict';
import { test } from 'node:test';

import { isOnSticker, moveBy, resizeBy, rotateBy, type Placement } from './placement.ts';

const p: Placement = { xRatio: 0.5, yRatio: 0.5, scale: 1, rotation: 0 };

test('moves, resizes, and rotates within limits', () => {
  assert.deepEqual(moveBy(p, 0.25, -0.25), { ...p, xRatio: 0.75, yRatio: 0.25 });
  assert.deepEqual(moveBy(p, 9, -9), { ...p, xRatio: 1, yRatio: 0 });
  assert.equal(resizeBy(p, 2).scale, 2);
  assert.equal(resizeBy(p, 100).scale, 3);
  assert.equal(resizeBy(p, 0.01).scale, 0.6);
  assert.equal(rotateBy({ ...p, rotation: 350 }, 20).rotation, 10);
});

test('touches follow the size and angle of the sticker', () => {
  assert.equal(isOnSticker(45, 0, p, 100, 40, 0), true);
  assert.equal(isOnSticker(0, 45, p, 100, 40, 0), false);
  assert.equal(isOnSticker(0, 45, { ...p, rotation: 90 }, 100, 40, 0), true);
  assert.equal(isOnSticker(45, 0, { ...p, rotation: 90 }, 100, 40, 0), false);
  assert.equal(isOnSticker(30, 30, { ...p, rotation: 45 }, 100, 40, 0), true); // clockwise on screen
  assert.equal(isOnSticker(30, -30, { ...p, rotation: 45 }, 100, 40, 0), false);
  assert.equal(isOnSticker(90, 0, { ...p, scale: 2 }, 100, 40, 0), true);
  assert.equal(isOnSticker(55, 0, p, 100, 40, 10), true);
});

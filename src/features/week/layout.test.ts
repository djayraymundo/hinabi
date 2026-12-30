import assert from 'node:assert/strict';
import { test } from 'node:test';

import { fitCount, fitsGrid, gridBox } from './layout.ts';

test('only whole items fit, in order', () => {
  assert.equal(fitCount([48, 48, 48], 105), 2);
  assert.equal(fitCount([48, 20, 20], 88), 3);
  assert.equal(fitCount([48, 20], 40), 0); // a later, shorter item never jumps ahead
  assert.equal(fitCount([20], -5), 0);
  assert.equal(fitCount([], 0), 0);
});

test('the spread is used at normal text size, and the list at larger sizes', () => {
  const smallAndroid = gridBox(360, 500);
  const iphone = gridBox(390, 645);
  assert.equal(fitsGrid(smallAndroid, 1), true);
  assert.equal(fitsGrid(iphone, 1.2), true);
  assert.equal(fitsGrid(smallAndroid, 1.3), false);
  assert.equal(fitsGrid(iphone, 2), false);
});

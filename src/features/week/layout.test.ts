import assert from 'node:assert/strict';
import { test } from 'node:test';

import { fitsGrid, gridBox, linesIn } from './layout.ts';

test('only whole lines count', () => {
  assert.equal(linesIn(112, 1), 5);
  assert.equal(linesIn(111, 1), 4);
  assert.equal(linesIn(0, 1), 0);
  // Day, date, and all 3 Big 3, with room for more.
  assert.ok(linesIn(gridBox(390, 645).height, 1) >= 6);
});

test('the spread is used at normal text size, and the list at larger sizes', () => {
  const smallAndroid = gridBox(360, 500);
  const iphone = gridBox(390, 645);
  assert.equal(fitsGrid(smallAndroid, 1), true);
  assert.equal(fitsGrid(iphone, 1.2), true);
  assert.equal(fitsGrid(smallAndroid, 1.3), false);
  assert.equal(fitsGrid(iphone, 2), false);
});

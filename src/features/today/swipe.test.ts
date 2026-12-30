import assert from 'node:assert/strict';
import { test } from 'node:test';

import { turnPage } from './swipe.ts';

test('released swipes turn the page or settle back', () => {
  assert.equal(turnPage(-150, 0, 390), 1);
  assert.equal(turnPage(150, 0, 390), -1);
  assert.equal(turnPage(-60, 0, 390), 0); // short and slow
  assert.equal(turnPage(-40, -800, 390), 1); // quick flick
  assert.equal(turnPage(-200, 900, 390), 0); // changed their mind
  assert.equal(turnPage(-200, 1500, 390), 0); // hard flick back never turns the other way
  assert.equal(turnPage(0, 0, 390), 0);
});

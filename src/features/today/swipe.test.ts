import assert from 'node:assert/strict';
import { test } from 'node:test';

import { settleSpring, turnPage } from './swipe.ts';

test('released swipes turn the page or settle back', () => {
  assert.equal(turnPage(-150, 0, 390), 1);
  assert.equal(turnPage(150, 0, 390), -1);
  assert.equal(turnPage(-60, 0, 390), 0); // short and slow
  assert.equal(turnPage(-40, -800, 390), 1); // quick flick
  assert.equal(turnPage(-200, 900, 390), 0); // changed their mind
  assert.equal(turnPage(-200, 1500, 390), 0); // hard flick back never turns the other way
  assert.equal(turnPage(0, 0, 390), 0);
});

test('slow releases settle softly, flicks stay snappy, and neither bounces', () => {
  for (const v of [800, -800, 3000]) assert.deepEqual([settleSpring(v).stiffness, settleSpring(v).damping], [900, 120]);
  assert.ok(settleSpring(0).stiffness < 900 / 2);
  assert.ok(settleSpring(-100).stiffness < settleSpring(-400).stiffness);
  for (const v of [0, 100, -400, 900]) {
    const { mass, stiffness, damping } = settleSpring(v);
    assert.ok(Math.abs(damping - 2 * Math.sqrt(stiffness * mass)) < 1e-9);
  }
});

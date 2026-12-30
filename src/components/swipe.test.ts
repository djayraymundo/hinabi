import assert from 'node:assert/strict';
import { test } from 'node:test';

import { PULL_AT, pullStage, settleSpring, turnPage } from './swipe.ts';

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

test('a pull changes the day only from the edge it started at, and only past the threshold', () => {
  assert.equal(pullStage(-PULL_AT, false, true), 2);
  assert.equal(pullStage(PULL_AT, true, false), -2);
  assert.equal(pullStage(-PULL_AT + 1, false, true), 1);
  assert.equal(pullStage(PULL_AT - 1, true, false), -1);
  assert.equal(pullStage(-5, false, true), 0);
  // A scroll that only reaches the edge, or a pull back into the page.
  assert.equal(pullStage(-900, false, false), 0);
  assert.equal(pullStage(-900, true, false), 0);
  assert.equal(pullStage(900, false, true), 0);
  // A day too short to scroll rests at both edges.
  assert.deepEqual([pullStage(-PULL_AT, true, true), pullStage(PULL_AT, true, true)], [2, -2]);
});

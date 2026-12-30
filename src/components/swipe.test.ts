import assert from 'node:assert/strict';
import { test } from 'node:test';

import { PULL_AT_BOTTOM, PULL_AT_TOP, pullStage, pullStretch, pullTurn, settleSpring, turnPage } from './swipe.ts';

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

test('a pull is ready only from the edge it started at, and only past the threshold', () => {
  const stage = (dy: number, top: boolean, bottom: boolean) => pullStage(dy, dy, top, bottom);
  assert.equal(stage(-PULL_AT_BOTTOM, false, true), 2);
  assert.equal(stage(PULL_AT_TOP, true, false), -2);
  assert.equal(stage(PULL_AT_TOP - 1, true, false), -1);
  assert.equal(stage(-PULL_AT_BOTTOM + 1, false, true), 1);
  assert.equal(stage(10, true, false), -1); // the hint shows right away
  assert.equal(stage(-900, true, false), 0); // back into the page
  assert.equal(stage(900, false, true), 0);
  // A day too short to scroll rests at both edges.
  assert.deepEqual([stage(-PULL_AT_BOTTOM, true, true), stage(PULL_AT_TOP, true, true)], [2, -2]);
});

test('releasing a pull changes the day unless the finger moved back', () => {
  assert.equal(pullTurn(-80, -80, 0, false, true), 1);
  assert.equal(pullTurn(130, 130, 0, true, false), -1);
  assert.equal(pullTurn(80, 80, 0, true, false), 0); // enough at the bottom, not at the top
  assert.equal(pullTurn(-60, -60, -100, false, true), 0); // short and slow
  assert.equal(pullTurn(-100, -130, 0, false, true), 0); // moved back, though still far
  assert.equal(pullStage(-100, -130, false, true), 1); // and "Bitawan" goes away
  assert.equal(pullTurn(-80, -85, 900, false, true), 0); // flicked back
});

test('a short flick changes the day only at the bottom, and a scroll that reaches the edge never does', () => {
  assert.equal(pullTurn(-35, -35, -900, false, true), 1);
  assert.equal(pullTurn(35, 35, 900, true, false), 0);
  assert.equal(pullTurn(110, 110, 3000, true, false), 0);
  assert.equal(pullTurn(-12, -12, -900, false, true), 0); // a twitch
  assert.equal(pullTurn(-35, -60, -900, false, true), 0); // moved back first
  assert.equal(pullTurn(-900, -900, -9000, false, false), 0);
  assert.equal(pullTurn(-900, -900, -9000, true, false), 0);
});

test('the page follows a pull with growing resistance', () => {
  assert.equal(pullStretch(0, 700), 0);
  assert.equal(pullStretch(-70, 700), -pullStretch(70, 700));
  const [near, far] = [pullStretch(60, 700), pullStretch(120, 700)];
  assert.ok(near > 25 && near < 60);
  assert.ok(far > near && far < near * 2);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { nextPayday, togglePayday } from './payday.ts';

test('the next payday, including today', () => {
  assert.equal(nextPayday('2027-01-13', [15, 30]), '2027-01-15');
  assert.equal(nextPayday('2027-01-15', [15, 30]), '2027-01-15');
  assert.equal(nextPayday('2027-07-06', [5, 20]), '2027-07-20');
  assert.equal(nextPayday('2026-12-31', [15, 30]), '2027-01-15');
  assert.equal(nextPayday('2027-01-13', []), null);
});

test('short months use their last day', () => {
  assert.equal(nextPayday('2027-02-16', [15, 30], false), '2027-02-28');
  assert.equal(nextPayday('2028-02-16', [30], false), '2028-02-29');
  assert.equal(nextPayday('2027-04-16', [31], false), '2027-04-30');
});

test('weekends and holidays move it earlier', () => {
  assert.equal(nextPayday('2027-01-16', [15, 30]), '2027-01-29'); // Saturday
  assert.equal(nextPayday('2027-02-16', [15, 30]), '2027-02-26'); // the 28th is a Sunday
  assert.equal(nextPayday('2027-03-20', [27]), '2027-03-24'); // Holy Week, Thursday to Saturday
  assert.equal(nextPayday('2027-12-16', [15, 30]), '2027-12-29'); // Rizal Day
  assert.equal(nextPayday('2027-12-16', [31]), '2027-12-29'); // two holidays in a row
  assert.equal(nextPayday('2027-02-20', [25]), '2027-02-25'); // special working day stays
  assert.equal(nextPayday('2027-01-16', [15, 30], false), '2027-01-30'); // turned off
});

test('a payday on the 1st can move into the month before', () => {
  assert.equal(nextPayday('2027-04-20', [1]), '2027-04-30'); // May 1 is a Saturday and Labor Day
  assert.equal(nextPayday('2027-07-31', [1]), '2027-09-01'); // August 1 was already paid on July 30
  assert.equal(nextPayday('2027-12-31', [1]), '2028-02-01'); // Saturday, January 1, 2028 was paid by then
});

test('tentative holidays never move a payday', () => {
  const eid = { date: '2027-03-10', name: 'Sample', type: 'regular', source: '', isTentative: true } as const;
  assert.equal(nextPayday('2027-03-01', [10], true, [eid]), '2027-03-10');
  assert.equal(nextPayday('2027-03-01', [10], true, [{ ...eid, isTentative: false }]), '2027-03-09');
});

test('picking one or two days', () => {
  assert.deepEqual(togglePayday([], 10), [10]);
  assert.deepEqual(togglePayday([10], 25), [10, 25]);
  assert.deepEqual(togglePayday([10, 25], 7), [25, 7]);
  assert.deepEqual(togglePayday([10, 25], 10), [25]);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { firstBlocks, weekDates, weekStart } from './week.ts';

test('a week runs from Monday to Sunday', () => {
  assert.equal(weekStart('2027-01-11'), '2027-01-11'); // Monday
  assert.equal(weekStart('2027-01-13'), '2027-01-11');
  assert.equal(weekStart('2027-01-17'), '2027-01-11'); // Sunday
  assert.equal(weekStart('2027-01-18'), '2027-01-18');
});

test('weeks cross months, years, and leap days', () => {
  assert.equal(weekStart('2027-01-01'), '2026-12-28');
  assert.equal(weekDates('2026-12-28').join(), '2026-12-28,2026-12-29,2026-12-30,2026-12-31,2027-01-01,2027-01-02,2027-01-03');
  assert.equal(weekStart('2027-05-02'), '2027-04-26');
  assert.equal(weekDates('2028-02-28').join(), '2028-02-28,2028-02-29,2028-03-01,2028-03-02,2028-03-03,2028-03-04,2028-03-05');
  assert.equal(weekDates('2027-02-22')[6], '2027-02-28');
});

test('a day shows its two earliest plans and counts the rest', () => {
  const at = (...hours: number[]) => hours.map((hour) => ({ hour, text: '' }));
  assert.deepEqual(firstBlocks(at(15, 7, 9)), { shown: at(7, 9), more: 1 });
  assert.deepEqual(firstBlocks(at(9)), { shown: at(9), more: 0 });
  assert.deepEqual(firstBlocks([]), { shown: [], more: 0 });
});

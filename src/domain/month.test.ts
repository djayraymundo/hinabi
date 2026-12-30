import assert from 'node:assert/strict';
import { test } from 'node:test';

import { addMonths, monthGrid, monthsBetween } from './month.ts';

/** Number of weeks, blanks before the 1st, and the last date. */
const shape = (period: string) => {
  const weeks = monthGrid(period);
  return [weeks.length, weeks[0].findIndex((d) => d !== null), weeks.flat().filter((d) => d !== null).at(-1)];
};

test('a month starts under the right weekday and has every date once', () => {
  assert.deepEqual(shape('2027-01'), [5, 4, '2027-01-31']); // starts on Friday, ends on Sunday
  for (const period of ['2027-01', '2027-02', '2027-08', '2028-02', '2026-12']) {
    const weeks = monthGrid(period);
    assert.ok(weeks.every((week) => week.length === 7));
    const dates = weeks.flat().filter((d) => d !== null);
    assert.deepEqual(dates, dates.map((_, i) => `${period}-${String(i + 1).padStart(2, '0')}`));
  }
});

test('February fits in 4 weeks, and a leap year adds the 29th', () => {
  assert.deepEqual(shape('2027-02'), [4, 0, '2027-02-28']);
  assert.deepEqual(shape('2028-02'), [5, 1, '2028-02-29']);
});

test('a month that starts late in the week takes 6 weeks', () => {
  assert.deepEqual(shape('2027-05'), [6, 5, '2027-05-31']); // Saturday
  assert.deepEqual(shape('2027-08'), [6, 6, '2027-08-31']); // Sunday
});

test('months step across years', () => {
  assert.equal(addMonths('2026-12', 1), '2027-01');
  assert.equal(addMonths('2027-01', -1), '2026-12');
  assert.equal(addMonths('2027-01', 13), '2028-02');
  assert.equal(monthsBetween('2026-12', '2027-01'), 1);
  assert.equal(monthsBetween('2027-02', '2025-12'), -14);
});

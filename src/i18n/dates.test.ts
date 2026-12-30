import assert from 'node:assert/strict';
import { test } from 'node:test';

import { addDays } from '../domain/dates.ts';
import { dayLetter, dayName, fullDate, monthDay, monthName, pullMore, weekRange, weekRangeSpoken } from './dates.ts';

test('day and month names are always in full', () => {
  assert.equal(dayName('2027-01-13'), 'Miyerkules');
  assert.equal(fullDate('2027-01-13'), 'Enero 13, 2027');
  assert.equal(monthDay('2027-01-15'), 'Enero 15');
  assert.equal(fullDate('2027-09-30'), 'Setyembre 30, 2027');
  assert.equal(fullDate('2028-02-29'), 'Pebrero 29, 2028');
  assert.equal(monthName('2027-12'), 'Disyembre 2027');
  const week = [0, 1, 2, 3, 4, 5, 6].map((i) => dayName(addDays('2027-01-11', i)));
  assert.equal(week.join(), 'Lunes,Martes,Miyerkules,Huwebes,Biyernes,Sabado,Linggo');
  assert.equal([0, 1, 2, 3, 4, 5, 6].map((i) => dayLetter(addDays('2027-01-11', i))).join(' '), 'L M M H B S L');
  const months = Array.from({ length: 12 }, (_, i) => fullDate(`2027-${String(i + 1).padStart(2, '0')}-01`).split(' ')[0]);
  assert.equal(months.join(), 'Enero,Pebrero,Marso,Abril,Mayo,Hunyo,Hulyo,Agosto,Setyembre,Oktubre,Nobyembre,Disyembre');
});

test('a week range names the month and year again only when they change', () => {
  assert.equal(weekRange('2027-01-11'), 'Enero 11 - 17, 2027');
  assert.equal(weekRange('2027-03-29'), 'Marso 29 - Abril 4, 2027');
  assert.equal(weekRange('2026-12-28'), 'Disyembre 28, 2026 - Enero 3, 2027');
  assert.equal(weekRangeSpoken('2027-01-11'), 'Enero 11 hanggang 17, 2027');
  assert.equal(weekRangeSpoken('2026-12-28'), 'Disyembre 28, 2026 hanggang Enero 3, 2027');
});

test('the pull hint says bukas and kahapon only from today', () => {
  assert.equal(pullMore('2027-01-13', 1, '2027-01-13'), 'Hilahin pa para sa bukas');
  assert.equal(pullMore('2027-01-13', -1, '2027-01-13'), 'Hilahin pa para sa kahapon');
  assert.equal(pullMore('2026-12-31', 1, '2027-01-01'), 'Hilahin pa para sa Biyernes');
  assert.equal(pullMore('2027-01-13', -1, '2027-01-01'), 'Hilahin pa para sa Martes');
});

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { WEEK_STARTS_ON, weekDates, weekItems, weekStart } from './week.ts';

test('Week runs from Sunday to Saturday', () => {
  assert.equal(weekStart('2027-01-10', WEEK_STARTS_ON), '2027-01-10'); // Sunday
  assert.equal(weekStart('2027-01-13', WEEK_STARTS_ON), '2027-01-10');
  assert.equal(weekStart('2027-01-16', WEEK_STARTS_ON), '2027-01-10'); // Saturday
  assert.equal(weekStart('2027-01-17', WEEK_STARTS_ON), '2027-01-17');
});

test('a week can also start on Monday', () => {
  assert.equal(weekStart('2027-01-17', 1), '2027-01-11'); // Sunday
  assert.equal(weekStart('2027-01-18', 1), '2027-01-18');
});

test('weeks cross months, years, and leap days', () => {
  assert.equal(weekStart('2027-01-01', WEEK_STARTS_ON), '2026-12-27');
  assert.equal(weekDates('2026-12-27').join(), '2026-12-27,2026-12-28,2026-12-29,2026-12-30,2026-12-31,2027-01-01,2027-01-02');
  assert.equal(weekStart('2027-05-01', WEEK_STARTS_ON), '2027-04-25');
  assert.equal(weekDates('2028-02-27').join(), '2028-02-27,2028-02-28,2028-02-29,2028-03-01,2028-03-02,2028-03-03,2028-03-04');
  assert.equal(weekDates('2027-02-21')[6], '2027-02-27');
});

test('a day lists Big 3 first, then plans by hour, then bills', () => {
  const day = {
    big3: [{ id: 'a', text: 'Una', done: true }, { id: 'b', text: 'Pangalawa', done: false }],
    blocks: [{ hour: 15, text: 'Tawag' }, { hour: 7, text: 'Hatid' }],
    meals: { almusal: '', tanghalian: '', merienda: '', hapunan: '' },
    tubig: 0,
    kape: 0,
    stickers: [],
  };
  const bill = { billId: 'k', period: '2027-01', name: 'Kuryente', amountCentavos: null, dueDate: '2027-01-15', paid: false };
  const names = weekItems(day, [bill]).map((i) => (i.kind === 'big3' ? i.item.text : i.kind === 'block' ? i.block.text : i.bill.name));
  assert.equal(names.join(), 'Una,Pangalawa,Hatid,Tawag,Kuryente');
  assert.equal(day.blocks[0].hour, 15); // the saved day is left as it was
});

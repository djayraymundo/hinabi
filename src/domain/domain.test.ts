import assert from 'node:assert/strict';
import { test } from 'node:test';

import { addDays, daysBetween, fromLocalDate, toLocalDate } from './dates.ts';
import { moveToNextDay, nextEmptyMeal, saveBig3, saveBlock, topZ, type Day } from './day.ts';
import { formatPeso, parsePeso } from './money.ts';

test('typed amounts become centavos', () => {
  assert.equal(parsePeso('1,499.50'), 149950);
  assert.equal(parsePeso('₱ 1499.5'), 149950);
  assert.equal(parsePeso('19.99'), 1999);
  assert.equal(parsePeso(' '), null);
  for (const bad of ['1499,50', '-5', 'abc', '1.234', '.']) assert.equal(parsePeso(bad), undefined);
});

test('dates cross months, years, and leap days', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2027-03-01', -1), '2027-02-28');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
  assert.equal(daysBetween('2026-12-31', '2027-01-02'), 2);
  assert.equal(fromLocalDate(toLocalDate('2027-01-13')), '2027-01-13');
  // Just after local midnight is still the local day, whatever UTC says.
  assert.equal(fromLocalDate(new Date(2027, 0, 13, 0, 5)), '2027-01-13');
});

test('pesos', () => {
  assert.equal(formatPeso(0), '₱0');
  assert.equal(formatPeso(367900), '₱3,679');
  assert.equal(formatPeso(123456705), '₱1,234,567.05');
});

const day = (...ids: string[]): Day => ({
  big3: ids.map((id) => ({ id, text: id, done: false })),
  blocks: [],
  meals: { almusal: '', tanghalian: '', merienda: '', hapunan: '' },
  tubig: 0,
  kape: 0,
  stickers: [],
});
const ids = (d: Day) => d.big3.map((i) => i.id).join();

test('moving to the next day', () => {
  const moved = moveToNextDay(day('a', 'b'), day('x', 'y'), 'a')!;
  assert.deepEqual(moved.map(ids), ['b', 'x,y,a']);

  const full = day('x', 'y', 'z');
  assert.equal(moveToNextDay(day('a', 'b'), full, 'a'), null);
  assert.deepEqual(moveToNextDay(day('a', 'b'), full, 'a', 'y')!.map(ids), ['y,b', 'x,a,z']);
  assert.equal(moveToNextDay(day('b'), day(), 'a'), null);
});

test('editing entries', () => {
  const item = { id: 'c', text: 'Bago', done: false };
  assert.equal(ids(saveBig3(day('a', 'b'), item)), 'a,b,c');
  assert.equal(ids(saveBig3(day('x', 'y', 'z'), item)), 'x,y,z'); // never a fourth
  assert.equal(saveBig3(day('x', 'c', 'z'), item).big3[1].text, 'Bago');

  const nine = saveBlock(day(), 9, 'Meeting');
  assert.deepEqual(nine.blocks, [{ hour: 9, text: 'Meeting' }]);
  assert.deepEqual(saveBlock(nine, 9, 'Laba').blocks, [{ hour: 9, text: 'Laba' }]);
  assert.deepEqual(saveBlock(nine, 9, '').blocks, []);
  assert.deepEqual(saveBlock(nine, 8, ''), nine);
});

test('chips fill the next empty meal', () => {
  const { meals } = day();
  assert.equal(nextEmptyMeal(meals), 'almusal');
  assert.equal(nextEmptyMeal({ ...meals, almusal: 'a', merienda: 'b' }), 'tanghalian');
  assert.equal(nextEmptyMeal({ almusal: 'a', tanghalian: 'b', merienda: 'c', hapunan: 'd' }), undefined);
});

test('the front sticker', () => {
  const s = { id: 's', art: 'kape', xRatio: 0, yRatio: 0, scale: 1, rotation: 0 };
  assert.equal(topZ([]), 0);
  assert.equal(topZ([{ ...s, zIndex: 7 }, { ...s, zIndex: 2 }]), 8);
});

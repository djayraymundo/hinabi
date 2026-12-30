import assert from 'node:assert/strict';
import { test } from 'node:test';

import { firstUse, parseProfile } from './profile.ts';

const saved = { welcomed: true, name: 'Niña', payday: [15, 30], movePayday: false, showPeligro: false, peligroDays: 7, showLegend: false };

test('a saved profile comes back the same', () => {
  assert.deepEqual(parseProfile(JSON.stringify(saved)), saved);
  const skipped = { ...saved, name: '', payday: [] };
  assert.deepEqual(parseProfile(JSON.stringify(skipped)), skipped);
});

test('a profile saved before the display settings keeps its answers and gets the defaults', () => {
  const { showPeligro, peligroDays, showLegend, ...old } = saved;
  const defaults = { showPeligro: true, peligroDays: 3, showLegend: true };
  assert.deepEqual(parseProfile(JSON.stringify(old)), { ...old, ...defaults });
  for (const days of [0, 8, 2.5, '3', null]) assert.equal(parseProfile(JSON.stringify({ ...saved, peligroDays: days })).peligroDays, 3);
  assert.deepEqual(parseProfile(JSON.stringify({ ...saved, showPeligro: 'no', showLegend: 0 })), { ...saved, showPeligro: true, showLegend: true });
});

test('missing or broken data falls back to the welcome', () => {
  for (const text of [null, '', '{"welcomed":tr', 'null', '5', '[]', '{}']) assert.equal(parseProfile(text), firstUse);
  const broken = [
    { welcomed: false }, { welcomed: 'true' }, { name: null }, { movePayday: undefined },
    { payday: '15' }, { payday: [0] }, { payday: [32] }, { payday: [1.5] }, { payday: ['15'] }, { payday: [15, 15] }, { payday: [1, 2, 3] },
  ];
  for (const change of broken) assert.equal(parseProfile(JSON.stringify({ ...saved, ...change })), firstUse);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { messengerList } from './messenger.ts';
import { checkedLast } from './palengke.ts';

const items = [
  { id: '1', name: 'Bangus', quantity: '1 kilo', checked: true },
  { id: '2', name: 'Kamatis', quantity: '', checked: false },
  { id: '3', name: 'Piña', quantity: '2', checked: false },
];

test('checked items move to the bottom', () => {
  assert.equal(checkedLast(items).map((i) => i.id).join(), '2,3,1');
});

test('the Messenger list has only unchecked items', () => {
  assert.equal(messengerList('Palengke:', items), 'Palengke:\n- Kamatis\n- Piña (2)');
});

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { billsBeforePayday, billsDueOn, billsMark, dueDateIn, editBill, newBill, nextPeriod, recentlyPaid, unpaidBills, unpaidDueOn, type Bill, type Payment } from './bills.ts';

const bill = (change: Partial<Bill> = {}): Bill => ({ id: 'a', name: 'Kuryente', amountCentavos: 100_000, dueDay: 10, firstPeriod: '2027-01', lastPeriod: null, ...change });
const pay = (b: Bill, period: string, paidOn: string): Payment => ({ billId: b.id, period, name: b.name, amountCentavos: b.amountCentavos, dueDate: dueDateIn(period, b.dueDay), paidOn });
const dates = (bills: Bill[], payments: Payment[], before: string) => unpaidBills(bills, payments, before).map((b) => b.dueDate);

test('due dates use the last day of short months', () => {
  assert.equal(dueDateIn('2027-02', 31), '2027-02-28');
  assert.equal(dueDateIn('2028-02', 30), '2028-02-29');
  assert.equal(dueDateIn('2027-04', 31), '2027-04-30');
  assert.equal(dueDateIn('2027-01', 31), '2027-01-31');
  assert.equal(nextPeriod('2027-12'), '2028-01');
});

test('a new bill starts at its next due date', () => {
  const draft = { name: 'Tubig', amountCentavos: null, dueDay: 13, monthly: true };
  assert.equal(newBill('x', draft, '2027-01-13').firstPeriod, '2027-01');
  assert.equal(newBill('x', draft, '2027-12-14').firstPeriod, '2028-01');
  assert.equal(newBill('x', { ...draft, dueDay: 31 }, '2027-02-28').firstPeriod, '2027-02');
  assert.equal(newBill('x', { ...draft, monthly: false }, '2027-01-14').lastPeriod, '2027-02');
});

test('bills due on one date, paid or not', () => {
  const b = bill({ dueDay: 31, lastPeriod: '2027-03' });
  const on = (date: string, payments: Payment[] = [], bills = [b]) => billsDueOn(bills, payments, date).map((d) => [d.name, d.amountCentavos, d.paid]);
  assert.deepEqual(on('2027-01-31'), [['Kuryente', 100_000, false]]);
  assert.deepEqual(on('2027-02-28'), [['Kuryente', 100_000, false]]);
  assert.deepEqual(on('2027-02-27'), []);
  assert.deepEqual(on('2026-12-31'), []); // before it started
  assert.deepEqual(on('2027-04-30'), []); // after it ended
  // Later edits never change a month that was already paid.
  const paid = [pay(b, '2027-01', '2027-01-20')];
  const edited = [{ ...b, name: 'Meralco', amountCentavos: 1, dueDay: 5 }];
  assert.deepEqual(on('2027-01-31', paid, edited), [['Kuryente', 100_000, true]]);
  assert.deepEqual(on('2027-01-05', paid, edited), []);
  assert.deepEqual(on('2027-02-05', paid, edited), [['Meralco', 1, false]]);
});

test('unpaid bills due in a week that crosses the year', () => {
  const week = ['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03'];
  const kuryente = bill({ dueDay: 31, firstPeriod: '2026-12' });
  const bills = [kuryente, bill({ id: 'b', dueDay: 2, amountCentavos: null }), bill({ id: 'c', dueDay: 4 })];
  assert.deepEqual(unpaidDueOn(bills, [], week), { billCount: 2, totalCentavos: 100_000, withoutAmount: 1 });
  assert.deepEqual(unpaidDueOn(bills, [pay(kuryente, '2026-12', '2026-12-30')], week), { billCount: 1, totalCentavos: 0, withoutAmount: 1 });
});

test('each month is paid by itself', () => {
  const b = bill();
  assert.deepEqual(dates([b], [], '2027-01-15'), ['2027-01-10']);
  assert.deepEqual(dates([b], [], '2027-03-15'), ['2027-01-10', '2027-02-10', '2027-03-10']);
  assert.deepEqual(dates([b], [pay(b, '2027-02', '2027-02-09')], '2027-03-15'), ['2027-01-10', '2027-03-10']);
  // Paid for now, so the next month shows instead.
  assert.deepEqual(dates([b], [pay(b, '2027-01', '2027-01-09')], '2027-01-15'), ['2027-02-10']);
  const once = bill({ lastPeriod: '2027-01' });
  assert.deepEqual(dates([once], [pay(once, '2027-01', '2027-01-09')], '2027-12-15'), []);
});

test('the total before payday counts overdue bills but not the payday itself', () => {
  const bills = [
    bill({ id: 'overdue', dueDay: 2 }),
    bill({ id: 'soon', dueDay: 14, amountCentavos: 50_050 }),
    bill({ id: 'no amount', dueDay: 12, amountCentavos: null }),
    bill({ id: 'on payday', dueDay: 15 }),
  ];
  assert.deepEqual(billsBeforePayday(bills, [], '2027-01-15'), { billCount: 3, totalCentavos: 150_050, withoutAmount: 1 });
  assert.deepEqual(unpaidBills(bills, [], '2027-01-15').map((b) => b.billId), ['overdue', 'no amount', 'soon', 'on payday']);
  assert.deepEqual(billsBeforePayday([], [], '2027-01-15'), { billCount: 0, totalCentavos: 0, withoutAmount: 0 });
});

test('editing keeps past payments and can end the repeat', () => {
  const b = bill();
  const payments = [pay(b, '2027-01', '2027-01-09')];
  const edited = editBill(b, { name: 'Meralco', amountCentavos: 200_000, dueDay: 20, monthly: false }, '2027-02');
  assert.equal(recentlyPaid([edited], payments, '2027-01-13')[0].name, 'Kuryente');
  assert.equal(recentlyPaid([edited], payments, '2027-01-13')[0].amountCentavos, 100_000);
  assert.deepEqual(dates([edited], payments, '2027-12-31'), ['2027-02-20']);
});

test('the paid list covers this month only', () => {
  const b = bill({ firstPeriod: '2026-11' });
  const payments = [pay(b, '2026-11', '2026-11-10'), pay(b, '2026-12', '2027-01-02'), pay(b, '2027-01', '2026-12-30')];
  assert.deepEqual(recentlyPaid([b], payments, '2027-01-13').map((p) => p.period), ['2026-12', '2027-01']);
  assert.deepEqual(recentlyPaid([], payments, '2027-01-13'), []);
});

test('a date is paid only when every bill due on it is paid', () => {
  assert.equal(billsMark([]), null);
  assert.equal(billsMark([{ paid: false }]), 'unpaid');
  assert.equal(billsMark([{ paid: true }, { paid: false }]), 'unpaid');
  assert.equal(billsMark([{ paid: true }, { paid: true }]), 'paid');
});

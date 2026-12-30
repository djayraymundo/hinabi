import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';

import { billsBeforePayday, editBill, unpaidBills, type Bill } from '../domain/bills.ts';
import { moveToNextDay, type Day } from '../domain/day.ts';
import { deleteBill, deletePayment, loadBills, saveBill, savePayment } from './bills.ts';
import { loadDay, loadPlannedDates, saveDays } from './days.ts';
import type { Db } from './db.ts';
import { migrate, MIGRATIONS } from './migrations.ts';
import { deletePalengke, loadPalengke, savePalengke } from './palengke.ts';

/** The same calls as expo-sqlite, on Node's own SQLite. */
function open(path = ':memory:') {
  const sqlite = new DatabaseSync(path);
  const db = {
    execSync: (sql: string) => sqlite.exec(sql),
    runSync: (sql: string, params: (string | number | null)[]) => sqlite.prepare(sql).run(...params),
    getAllSync: (sql: string, params: string[] = []) => sqlite.prepare(sql).all(...params).map((r) => ({ ...r })),
    getFirstSync: (sql: string) => sqlite.prepare(sql).get() ?? null,
    withTransactionSync: (task: () => void) => {
      sqlite.exec('BEGIN');
      try {
        task();
        sqlite.exec('COMMIT');
      } catch (e) {
        sqlite.exec('ROLLBACK');
        throw e;
      }
    },
  } as unknown as Db;
  return { db, close: () => sqlite.close() };
}

function fresh() {
  const { db } = open();
  migrate(db);
  return db;
}

const D1 = '2027-01-31';
const D2 = '2027-02-01';
const empty = () => loadDay(fresh(), D1);
const item = (id: string, done = false) => ({ id, text: `Gawin ${id}`, done });
const version = (db: Db) => db.getFirstSync<{ user_version: number }>('PRAGMA user_version')!.user_version;
const count = (db: Db, table: string) => db.getFirstSync<{ n: number }>(`SELECT count(*) AS n FROM ${table}`)!.n;
const kuryente: Bill = { id: 'k', name: 'Kuryente', amountCentavos: 150_000, dueDay: 31, firstPeriod: '2027-01', lastPeriod: null };

const fullDay: Day = {
  big3: [item('b'), item('a', true)],
  blocks: [{ hour: 7, text: 'Hatid si Niño' }, { hour: 15, text: 'Tawag' }],
  meals: { almusal: '', tanghalian: 'Adobo', merienda: '', hapunan: 'Tinola' },
  tubig: 3,
  kape: 1,
  stickers: [{ id: 's', art: 'taho', xRatio: 0.25, yRatio: 0.5, scale: 1.5, rotation: -9.5, zIndex: 0 }],
};

test('migrations run once, and a new planner is empty', () => {
  const db = fresh();
  assert.equal(version(db), MIGRATIONS.length);
  migrate(db);
  assert.deepEqual(loadDay(db, D1), { big3: [], blocks: [], meals: { almusal: '', tanghalian: '', merienda: '', hapunan: '' }, tubig: 0, kape: 0, stickers: [] });
  assert.deepEqual(loadBills(db), { bills: [], payments: [] });
  assert.deepEqual(loadPalengke(db), []);
});

test('a later migration keeps the data, and a broken one changes nothing', () => {
  const db = fresh();
  saveBill(db, kuryente);
  assert.throws(() => migrate(db, [...MIGRATIONS, 'ALTER TABLE bills ADD COLUMN note TEXT; NOT SQL;']));
  assert.equal(version(db), MIGRATIONS.length);
  migrate(db, [...MIGRATIONS, 'ALTER TABLE bills ADD COLUMN note TEXT;']);
  assert.equal(version(db), MIGRATIONS.length + 1);
  assert.deepEqual(loadBills(db).bills, [kuryente]);
});

test('a planner from a newer app is refused, not changed', () => {
  const db = fresh();
  db.execSync('PRAGMA user_version = 99');
  assert.throws(() => migrate(db), /newer app/);
  assert.equal(version(db), 99);
});

test('everything is still there after closing and reopening', () => {
  const folder = mkdtempSync(join(tmpdir(), 'hinabi-'));
  try {
    const first = open(join(folder, 'test.db'));
    migrate(first.db);
    saveDays(first.db, { [D1]: empty() }, { [D1]: fullDay });
    saveBill(first.db, kuryente);
    const payment = { billId: 'k', period: '2027-01', name: 'Kuryente', amountCentavos: 150_000, dueDate: D1, paidOn: D1 };
    savePayment(first.db, payment);
    savePalengke(first.db, [{ id: 'p', name: 'Piña', quantity: '2', checked: true }]);
    first.close();

    const second = open(join(folder, 'test.db'));
    migrate(second.db);
    assert.deepEqual(loadDay(second.db, D1), fullDay);
    assert.deepEqual(loadBills(second.db), { bills: [kuryente], payments: [payment] });
    assert.deepEqual(loadPalengke(second.db), [{ id: 'p', name: 'Piña', quantity: '2', checked: true }]);
    second.close();
  } finally {
    rmSync(folder, { recursive: true });
  }
});

test('rows get a UUID, timestamps, and a soft delete that undo brings back', () => {
  const db = fresh();
  const none = { [D1]: empty() };
  saveDays(db, none, { [D1]: fullDay });
  const { id, createdAt } = db.getFirstSync<{ id: string; createdAt: number }>('SELECT id, createdAt FROM time_blocks')!;
  assert.match(id, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  assert.ok(createdAt > 0);

  saveDays(db, { [D1]: fullDay }, none);
  assert.deepEqual(loadDay(db, D1), empty());
  assert.equal(count(db, 'stickers'), 1);

  saveDays(db, none, { [D1]: fullDay });
  assert.deepEqual(loadDay(db, D1), fullDay);
  assert.equal(count(db, 'time_blocks'), 2);
});

test('a month lists dates with a Big 3 item or a time block, until they are removed', () => {
  const db = fresh();
  const big3Only = { ...empty(), big3: [item('x')] };
  const blockOnly = { ...empty(), blocks: [{ hour: 7, text: 'Hatid' }] };
  const none = { [D1]: empty(), [D2]: empty(), '2027-01-01': empty(), '2027-01-02': empty() };
  const days = { [D1]: fullDay, [D2]: big3Only, '2027-01-01': blockOnly, '2027-01-02': { ...empty(), kape: 1 } };
  saveDays(db, none, days);
  assert.deepEqual([...loadPlannedDates(db, '2027-01')].sort(), ['2027-01-01', D1]);
  assert.deepEqual([...loadPlannedDates(db, '2027-02')], [D2]);
  saveDays(db, days, none);
  assert.equal(loadPlannedDates(db, '2027-01').size, 0);
});

test('"Bukas na lang" moves the item, or trades places when tomorrow is full', () => {
  const db = fresh();
  const move = (id: string, swapWithId?: string) => {
    const [day, next] = [loadDay(db, D1), loadDay(db, D2)];
    const moved = moveToNextDay(day, next, id, swapWithId)!;
    saveDays(db, { [D1]: day, [D2]: next }, { [D1]: moved[0], [D2]: moved[1] });
    return [D1, D2].map((d) => loadDay(db, d).big3.map((i) => i.id).join());
  };
  saveDays(db, { [D1]: empty(), [D2]: empty() }, { [D1]: { ...empty(), big3: [item('a'), item('b')] }, [D2]: { ...empty(), big3: [item('x'), item('y')] } });
  assert.deepEqual(move('a'), ['b', 'x,y,a']);
  assert.deepEqual(move('b', 'y'), ['y', 'x,b,a']);
  assert.equal(count(db, 'big3_items'), 4);
});

test('a save that fails part way changes nothing', () => {
  const db = fresh();
  saveDays(db, { [D1]: empty() }, { [D1]: fullDay });
  const broken = { ...fullDay, big3: [], tubig: 8, stickers: [{ ...fullDay.stickers[0], art: null as unknown as string }] };
  assert.throws(() => saveDays(db, { [D1]: fullDay }, { [D1]: broken }));
  assert.deepEqual(loadDay(db, D1), fullDay);
});

test('payments are per month, and survive edits, deletes, and undo', () => {
  const db = fresh();
  saveBill(db, kuryente);
  const due = () => {
    const { bills, payments } = loadBills(db);
    return unpaidBills(bills, payments, '2027-03-15').map((b) => b.dueDate).join();
  };
  assert.equal(due(), '2027-01-31,2027-02-28');
  const { bills, payments } = loadBills(db);
  const january = { ...unpaidBills(bills, payments, '2027-03-15')[0], paidOn: '2027-01-30' };
  savePayment(db, january);
  savePayment(db, january);
  assert.equal(due(), '2027-02-28');
  assert.equal(loadBills(db).payments.length, 1);

  saveBill(db, editBill(kuryente, { name: 'Meralco', amountCentavos: 99_900, dueDay: 31, monthly: true }, '2027-02'));
  assert.deepEqual(loadBills(db).payments, [january]);
  assert.equal(billsBeforePayday(loadBills(db).bills, loadBills(db).payments, '2027-03-15').totalCentavos, 99_900);

  const [saved] = loadBills(db).bills;
  deleteBill(db, 'k');
  assert.deepEqual(loadBills(db).bills, []);
  saveBill(db, saved);
  assert.equal(due(), '2027-02-28');

  deletePayment(db, january);
  assert.equal(due(), '2027-01-31,2027-02-28');
});

test('Palengke items keep their place after an edit or an undo', () => {
  const db = fresh();
  const items = ['Bangus', 'Kamatis', 'Bigas'].map((name) => ({ id: name, name, quantity: '', checked: false }));
  savePalengke(db, items);
  savePalengke(db, [{ ...items[1], quantity: '1 kilo' }]);
  deletePalengke(db, items.slice(0, 1));
  assert.equal(loadPalengke(db).map((i) => i.name + i.quantity).join(), 'Kamatis1 kilo,Bigas');
  savePalengke(db, items.slice(0, 1));
  assert.equal(loadPalengke(db).map((i) => i.id).join(), 'Bangus,Kamatis,Bigas');
});

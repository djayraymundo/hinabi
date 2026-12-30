import type { PlannerDate } from '../domain/dates.ts';
import type { Big3Item, Day, Meal, Sticker, TimeBlock } from '../domain/day.ts';
import { put, softDelete, type Db, type Row } from './db.ts';

export type Days = Record<PlannerDate, Day>;

export function loadDay(db: Db, date: PlannerDate): Day {
  const rows = <T>(columns: string, table: string, order: string) =>
    db.getAllSync<T>(`SELECT ${columns} FROM ${table} WHERE date = ? AND deletedAt IS NULL ORDER BY ${order}`, [date]);
  const meals = rows<{ meal: Meal; text: string }>('meal, text', 'meals', 'meal');
  const drinks = rows<{ drink: string; count: number }>('drink, count', 'drinks', 'drink');
  const count = (drink: string) => drinks.find((d) => d.drink === drink)?.count ?? 0;
  return {
    big3: rows<Omit<Big3Item, 'done'> & { done: number }>('id, text, done', 'big3_items', 'position').map((i) => ({ ...i, done: i.done === 1 })),
    blocks: rows<TimeBlock>('hour, text', 'time_blocks', 'hour'),
    meals: { almusal: '', tanghalian: '', merienda: '', hapunan: '', ...Object.fromEntries(meals.map((m) => [m.meal, m.text])) },
    tubig: count('tubig'),
    kape: count('kape'),
    stickers: rows<Sticker>('id, art, xRatio, yRatio, scale, rotation, zIndex', 'stickers', 'zIndex'),
  };
}

/** Dates in a month (`YYYY-MM`) with a Big 3 item or a time block. One query, so a month never has to load every day. */
export function loadPlannedDates(db: Db, period: string): Set<PlannerDate> {
  const month = [`${period}-01`, `${period}-31`];
  const rows = db.getAllSync<{ date: PlannerDate }>(
    `SELECT date FROM big3_items WHERE date BETWEEN ? AND ? AND deletedAt IS NULL
     UNION SELECT date FROM time_blocks WHERE date BETWEEN ? AND ? AND deletedAt IS NULL`,
    [...month, ...month],
  );
  return new Set(rows.map((r) => r.date));
}

type Saved = { table: string; key: Row; row: Row };

/** Every row these days need, by a name that stays the same when an item moves to another date. */
function rowsOf(days: Days): Map<string, Saved> {
  const all = Object.entries(days).flatMap(([date, day]): Saved[] => [
    ...day.big3.map(({ id, text, done }, position) => ({ table: 'big3_items', key: { id }, row: { date, text, done: Number(done), position } })),
    ...day.blocks.map(({ hour, text }) => ({ table: 'time_blocks', key: { date, hour }, row: { text } })),
    ...Object.entries(day.meals).filter(([, text]) => text).map(([meal, text]) => ({ table: 'meals', key: { date, meal }, row: { text } })),
    ...(['tubig', 'kape'] as const).filter((drink) => day[drink]).map((drink) => ({ table: 'drinks', key: { date, drink }, row: { count: day[drink] } })),
    ...day.stickers.map(({ id, ...sticker }) => ({ table: 'stickers', key: { id }, row: { date, ...sticker } })),
  ]);
  return new Map(all.map((s) => [JSON.stringify([s.table, s.key]), s]));
}

/** Saves only what changed between `before` and `after`, all of it or none of it. */
export function saveDays(db: Db, before: Days, after: Days) {
  const old = rowsOf(before);
  const next = rowsOf(after);
  db.withTransactionSync(() => {
    for (const [name, { table, key }] of old) if (!next.has(name)) softDelete(db, table, key);
    for (const [name, { table, key, row }] of next) {
      if (JSON.stringify(old.get(name)?.row) !== JSON.stringify(row)) put(db, table, { ...key, ...row }, Object.keys(key));
    }
  });
}

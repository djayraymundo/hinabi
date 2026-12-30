import type { SQLiteDatabase } from 'expo-sqlite';

/** The part of expo-sqlite the repositories use. Every call finishes, and is saved, before it returns. */
export type Db = Pick<SQLiteDatabase, 'execSync' | 'runSync' | 'getAllSync' | 'getFirstSync' | 'withTransactionSync'>;

export type Row = Record<string, string | number | null>;

/** Adds a row, or updates the one with the same `key`. Also brings back a deleted row. */
export function put(db: Db, table: string, row: Row, key: string[] = ['id']) {
  const now = Date.now();
  const all: Row = { ...row, createdAt: now, updatedAt: now };
  const columns = Object.keys(all);
  const changed = columns.filter((c) => c !== 'createdAt' && !key.includes(c));
  db.runSync(
    `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})
     ON CONFLICT (${key.join(', ')}) DO UPDATE SET ${changed.map((c) => `${c} = excluded.${c}`).join(', ')}, deletedAt = NULL`,
    Object.values(all),
  );
}

/** Marks the row as deleted. Nothing is ever erased. */
export function softDelete(db: Db, table: string, key: Row) {
  const now = Date.now();
  const where = Object.keys(key).map((c) => `${c} = ?`).join(' AND ');
  db.runSync(`UPDATE ${table} SET deletedAt = ?, updatedAt = ? WHERE ${where} AND deletedAt IS NULL`, [now, now, ...Object.values(key)]);
}

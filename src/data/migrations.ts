import type { Db } from './db.ts';

// A version 4 UUID, for rows the app never needs to name itself.
const UUID = `(lower(
  hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-4' || substr(hex(randomblob(2)), 2) || '-' ||
  substr('89ab', 1 + abs(random() % 4), 1) || substr(hex(randomblob(2)), 2) || '-' || hex(randomblob(6))
))`;

const TIMES = 'createdAt INTEGER NOT NULL, updatedAt INTEGER NOT NULL, deletedAt INTEGER';

/** One entry per version, in order. Never edit one that has shipped. Add a new one instead. */
export const MIGRATIONS = [
  `
  CREATE TABLE big3_items (
    id TEXT PRIMARY KEY NOT NULL, date TEXT NOT NULL, text TEXT NOT NULL, done INTEGER NOT NULL, position INTEGER NOT NULL, ${TIMES}
  );
  CREATE INDEX big3_items_date ON big3_items (date);

  CREATE TABLE time_blocks (
    id TEXT PRIMARY KEY NOT NULL DEFAULT ${UUID}, date TEXT NOT NULL, hour INTEGER NOT NULL, text TEXT NOT NULL, ${TIMES},
    UNIQUE (date, hour)
  );

  CREATE TABLE meals (
    id TEXT PRIMARY KEY NOT NULL DEFAULT ${UUID}, date TEXT NOT NULL, meal TEXT NOT NULL, text TEXT NOT NULL, ${TIMES},
    UNIQUE (date, meal)
  );

  CREATE TABLE drinks (
    id TEXT PRIMARY KEY NOT NULL DEFAULT ${UUID}, date TEXT NOT NULL, drink TEXT NOT NULL, count INTEGER NOT NULL, ${TIMES},
    UNIQUE (date, drink)
  );

  CREATE TABLE stickers (
    id TEXT PRIMARY KEY NOT NULL, date TEXT NOT NULL, art TEXT NOT NULL,
    xRatio REAL NOT NULL, yRatio REAL NOT NULL, scale REAL NOT NULL, rotation REAL NOT NULL, zIndex INTEGER NOT NULL, ${TIMES}
  );
  CREATE INDEX stickers_date ON stickers (date);

  CREATE TABLE bills (
    id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL, amountCentavos INTEGER, dueDay INTEGER NOT NULL,
    firstPeriod TEXT NOT NULL, lastPeriod TEXT, ${TIMES}
  );

  CREATE TABLE bill_payments (
    id TEXT PRIMARY KEY NOT NULL DEFAULT ${UUID}, billId TEXT NOT NULL REFERENCES bills (id), period TEXT NOT NULL,
    name TEXT NOT NULL, amountCentavos INTEGER, dueDate TEXT NOT NULL, paidOn TEXT NOT NULL, ${TIMES},
    UNIQUE (billId, period)
  );

  CREATE TABLE palengke_items (
    id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL, quantity TEXT NOT NULL, checked INTEGER NOT NULL, ${TIMES}
  );
  `,
];

/** Brings the database up to date. Each version is applied completely or not at all. */
export function migrate(db: Db, migrations = MIGRATIONS) {
  const version = db.getFirstSync<{ user_version: number }>('PRAGMA user_version')?.user_version ?? 0;
  if (version > migrations.length) throw new Error(`The planner was saved by a newer app (version ${version}).`);
  migrations.slice(version).forEach((sql, i) =>
    db.withTransactionSync(() => {
      db.execSync(sql);
      db.execSync(`PRAGMA user_version = ${version + i + 1}`);
    }),
  );
}

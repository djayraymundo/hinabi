import type { PalengkeItem } from '../domain/palengke.ts';
import { put, softDelete, type Db } from './db.ts';

export const loadPalengke = (db: Db): PalengkeItem[] =>
  db
    .getAllSync<Omit<PalengkeItem, 'checked'> & { checked: number }>('SELECT id, name, quantity, checked FROM palengke_items WHERE deletedAt IS NULL ORDER BY createdAt, rowid')
    .map((i) => ({ ...i, checked: i.checked === 1 }));

/** Adds, edits, or brings back items. A restored item returns to its old place. */
export const savePalengke = (db: Db, items: PalengkeItem[]) =>
  db.withTransactionSync(() => items.forEach(({ id, name, quantity, checked }) => put(db, 'palengke_items', { id, name, quantity, checked: Number(checked) })));

export const deletePalengke = (db: Db, items: PalengkeItem[]) =>
  db.withTransactionSync(() => items.forEach(({ id }) => softDelete(db, 'palengke_items', { id })));

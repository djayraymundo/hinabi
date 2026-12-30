import type { Bill, BillDue, Payment } from '../domain/bills.ts';
import { put, softDelete, type Db } from './db.ts';

export const loadBills = (db: Db): { bills: Bill[]; payments: Payment[] } => ({
  bills: db.getAllSync<Bill>('SELECT id, name, amountCentavos, dueDay, firstPeriod, lastPeriod FROM bills WHERE deletedAt IS NULL ORDER BY createdAt, rowid'),
  payments: db.getAllSync<Payment>('SELECT billId, period, name, amountCentavos, dueDate, paidOn FROM bill_payments WHERE deletedAt IS NULL ORDER BY createdAt, rowid'),
});

/** Adds, edits, or brings back a bill. Payment records are never touched. */
export const saveBill = (db: Db, { id, name, amountCentavos, dueDay, firstPeriod, lastPeriod }: Bill) =>
  put(db, 'bills', { id, name, amountCentavos, dueDay, firstPeriod, lastPeriod });

export const deleteBill = (db: Db, id: string) => softDelete(db, 'bills', { id });

/** One payment per bill and month, so a double tap cannot record it twice. */
export const savePayment = (db: Db, { billId, period, name, amountCentavos, dueDate, paidOn }: Payment) =>
  put(db, 'bill_payments', { billId, period, name, amountCentavos, dueDate, paidOn }, ['billId', 'period']);

export const deletePayment = (db: Db, { billId, period }: Pick<BillDue, 'billId' | 'period'>) => softDelete(db, 'bill_payments', { billId, period });

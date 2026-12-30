import { createContext, use, useState, type PropsWithChildren } from 'react';

import { deleteBill, deletePayment, loadBills, saveBill, savePayment } from '@/data/bills';
import { newId, trySave, useDb } from '@/data/planner-data';
import { editBill, newBill, type Bill, type BillDraft, type BillDue, type Period } from '@/domain/bills';
import type { PlannerDate } from '@/domain/dates';

/** Saved bills and payments, shared by Today and Lists. Every action returns false if it could not be saved. */
function useBillsState() {
  const db = useDb();
  const [state, setState] = useState(() => loadBills(db));
  const change = (write: () => void) =>
    trySave(() => {
      write();
      setState(loadBills(db));
    });
  return {
    ...state,
    add: (draft: BillDraft, today: PlannerDate) => change(() => saveBill(db, newBill(newId(), draft, today))),
    edit: (bill: Bill, draft: BillDraft, period: Period) => change(() => saveBill(db, editBill(bill, draft, period))),
    /** Payment records stay, so undo brings everything back. */
    remove: (id: string) => change(() => deleteBill(db, id)),
    restore: (bill: Bill) => change(() => saveBill(db, bill)),
    pay: (due: BillDue, paidOn: PlannerDate) => change(() => savePayment(db, { ...due, paidOn })),
    unpay: (due: BillDue) => change(() => deletePayment(db, due)),
  };
}

const BillsContext = createContext<ReturnType<typeof useBillsState> | null>(null);

export function BillsProvider({ children }: PropsWithChildren) {
  return <BillsContext value={useBillsState()}>{children}</BillsContext>;
}

export function useBills() {
  const value = use(BillsContext);
  if (!value) throw new Error('useBills needs BillsProvider');
  return value;
}

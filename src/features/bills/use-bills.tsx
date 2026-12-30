import { createContext, use, useState, type PropsWithChildren } from 'react';

import { editBill, newBill, type Bill, type BillDraft, type BillDue, type Payment, type Period } from '@/domain/bills';
import { fromLocalDate, type PlannerDate } from '@/domain/dates';
import { newId } from '@/mocks/new-id';
import { sampleBills } from '@/mocks/sample-lists';

/** Bills and payments, shared by Today and Lists. In memory only, over sample data. */
function useBillsState() {
  const [{ bills, payments }, setState] = useState(() => sampleBills(fromLocalDate(new Date())));
  const setBills = (change: (bills: Bill[]) => Bill[]) => setState((s) => ({ ...s, bills: change(s.bills) }));
  const unpay = ({ billId, period }: BillDue) =>
    setState((s) => ({ ...s, payments: s.payments.filter((p) => p.billId !== billId || p.period !== period) }));
  return {
    bills,
    payments,
    add: (draft: BillDraft, today: PlannerDate) => {
      const bill = newBill(newId(), draft, today);
      setBills((all) => [...all, bill]);
    },
    edit: (id: string, draft: BillDraft, period: Period) => setBills((all) => all.map((b) => (b.id === id ? editBill(b, draft, period) : b))),
    /** Payment records stay, so undo brings everything back. */
    remove: (id: string) => setBills((all) => all.filter((b) => b.id !== id)),
    restore: (bill: Bill) => setBills((all) => [...all, bill]),
    pay: (due: BillDue, paidOn: PlannerDate) => {
      unpay(due); // A double tap must not record it twice.
      setState((s) => ({ ...s, payments: [...s.payments, { ...due, paidOn }] satisfies Payment[] }));
    },
    unpay,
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

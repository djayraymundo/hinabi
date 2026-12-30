import { fromLocalDate, type PlannerDate } from './dates.ts';

/** A billing month, `YYYY-MM`. */
export type Period = string;

export type Bill = {
  id: string;
  name: string;
  amountCentavos: number | null;
  /** 1 to 31. Shorter months use their last day. */
  dueDay: number;
  firstPeriod: Period;
  /** Null repeats every month. A one-time bill ends in its first period. */
  lastPeriod: Period | null;
};

/** One bill in one month. */
export type BillDue = Pick<Bill, 'name' | 'amountCentavos'> & { billId: string; period: Period; dueDate: PlannerDate };

/** A copy of the bill as it was paid, so later edits never change it. */
export type Payment = BillDue & { paidOn: PlannerDate };

export type BillDraft = Pick<Bill, 'name' | 'amountCentavos' | 'dueDay'> & { monthly: boolean };

export type BillSummary = {
  billCount: number;
  totalCentavos: number;
  /** How many of `billCount` have no amount yet. */
  withoutAmount: number;
};

export const periodOf = (date: PlannerDate): Period => date.slice(0, 7);

export function nextPeriod(period: Period): Period {
  const [y, m] = period.split('-').map(Number);
  return periodOf(fromLocalDate(new Date(y, m, 1, 12)));
}

export function dueDateIn(period: Period, dueDay: number): PlannerDate {
  const [y, m] = period.split('-').map(Number);
  return fromLocalDate(new Date(y, m - 1, Math.min(dueDay, new Date(y, m, 0).getDate()), 12));
}

/** A new bill starts at its next due date, so it is never overdue right away. */
export function firstPeriodFor(today: PlannerDate, dueDay: number): Period {
  const period = periodOf(today);
  return dueDateIn(period, dueDay) < today ? nextPeriod(period) : period;
}

export function newBill(id: string, { monthly, ...draft }: BillDraft, today: PlannerDate): Bill {
  const firstPeriod = firstPeriodFor(today, draft.dueDay);
  return { ...draft, id, firstPeriod, lastPeriod: monthly ? null : firstPeriod };
}

/** Turning off the monthly repeat makes `period` the last one. */
export const editBill = (bill: Bill, { monthly, ...draft }: BillDraft, period: Period): Bill => ({
  ...bill,
  ...draft,
  lastPeriod: monthly ? null : (bill.lastPeriod ?? period),
});

const dueIn = (bill: Bill, period: Period): BillDue => ({
  billId: bill.id, period, name: bill.name, amountCentavos: bill.amountCentavos, dueDate: dueDateIn(period, bill.dueDay),
});

/** Bills due on one date, paid or not. A paid one shows as it was when paid. */
export function billsDueOn(bills: Bill[], payments: Payment[], date: PlannerDate): (BillDue & { paid: boolean })[] {
  const period = periodOf(date);
  return bills.flatMap((bill) => {
    const payment = payments.find((p) => p.billId === bill.id && p.period === period);
    if (!payment && (period < bill.firstPeriod || (bill.lastPeriod !== null && period > bill.lastPeriod))) return [];
    const due = payment ?? dueIn(bill, period);
    return due.dueDate === date ? [{ ...due, paid: payment !== undefined }] : [];
  });
}

/** How one date's bills stand: any still unpaid, all paid, or none due. */
export const billsMark = (due: { paid: boolean }[]): 'unpaid' | 'paid' | null =>
  due.length === 0 ? null : due.every((b) => b.paid) ? 'paid' : 'unpaid';

/**
 * Everything unpaid and due before `before`, earliest first, so overdue bills lead.
 * A bill with nothing due by then shows its next unpaid month instead.
 */
export function unpaidBills(bills: Bill[], payments: Payment[], before: PlannerDate): BillDue[] {
  const paid = new Set(payments.map((p) => `${p.billId} ${p.period}`));
  return bills
    .flatMap((bill) => {
      const due: BillDue[] = [];
      for (let period = bill.firstPeriod; bill.lastPeriod === null || period <= bill.lastPeriod; period = nextPeriod(period)) {
        if (paid.has(`${bill.id} ${period}`)) continue;
        const next = dueIn(bill, period);
        if (next.dueDate >= before && due.length > 0) break;
        due.push(next);
        if (next.dueDate >= before) break;
      }
      return due;
    })
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

const summarize = (due: BillDue[]): BillSummary => ({
  billCount: due.length,
  totalCentavos: due.reduce((sum, b) => sum + (b.amountCentavos ?? 0), 0),
  withoutAmount: due.filter((b) => b.amountCentavos === null).length,
});

/** Unpaid bills due on any of these dates. */
export const unpaidDueOn = (bills: Bill[], payments: Payment[], dates: PlannerDate[]): BillSummary =>
  summarize(dates.flatMap((date) => billsDueOn(bills, payments, date).filter((b) => !b.paid)));

/** Bago Mag-Sahod: unpaid bills due before the payday, including overdue ones. */
export function billsBeforePayday(bills: Bill[], payments: Payment[], payday: PlannerDate): BillSummary {
  return summarize(unpaidBills(bills, payments, payday).filter((b) => b.dueDate < payday));
}

/** Paid this month, or paid for this month or later. Older records are kept but not listed. */
export function recentlyPaid(bills: Bill[], payments: Payment[], today: PlannerDate): Payment[] {
  const month = periodOf(today);
  return payments
    .filter((p) => bills.some((b) => b.id === p.billId) && (p.period >= month || periodOf(p.paidOn) >= month))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

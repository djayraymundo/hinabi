// SAMPLE DATA, UI/UX phase only. Due dates are relative to the phone's current date.
import { periodOf, type Bill, type Payment } from '@/domain/bills';
import { addDays, toLocalDate, type PlannerDate } from '@/domain/dates';
import type { PalengkeItem } from '@/domain/palengke';

export function sampleBills(today: PlannerDate): { bills: Bill[]; payments: Payment[] } {
  const bill = (id: string, name: string, amountCentavos: number | null, dueIn: number, monthly = true): Bill => {
    const due = addDays(today, dueIn);
    return { id, name, amountCentavos, dueDay: toLocalDate(due).getDate(), firstPeriod: periodOf(due), lastPeriod: monthly ? null : periodOf(due) };
  };
  const load = bill('sample-load', 'Load ni Nanay', 29_900, -1);
  return {
    bills: [
      bill('sample-tubig', 'Tubig', 48_000, -2),
      bill('sample-internet', 'Internet', 149_900, 1),
      bill('sample-kuryente', 'Kuryente', null, 3),
      bill('sample-field-trip', 'Field trip ni Niño', 65_000, 8, false),
      bill('sample-renta', 'Renta sa bahay', 650_000, 18),
      load,
    ],
    payments: [{ billId: load.id, period: load.firstPeriod, name: load.name, amountCentavos: load.amountCentavos, dueDate: addDays(today, -1), paidOn: today }],
  };
}

export const samplePalengke: PalengkeItem[] = [
  { id: 'sample-bangus', name: 'Bangus', quantity: '1 kilo', checked: false },
  { id: 'sample-kamatis', name: 'Kamatis', quantity: '', checked: false },
  { id: 'sample-kangkong', name: 'Kangkong', quantity: '2 tali', checked: false },
  { id: 'sample-bigas', name: 'Bigas', quantity: '5 kilo', checked: true },
];

import { createContext, use, useCallback, useReducer, useState, type PropsWithChildren } from 'react';

import { loadDay, loadPlannedDates, saveDays, type Days } from '@/data/days';
import type { Db } from '@/data/db';
import { newId, trySave, useDb } from '@/data/planner-data';
import { billsBeforePayday, periodOf, type Period } from '@/domain/bills';
import { addDays, daysBetween, type PlannerDate } from '@/domain/dates';
import { moveToNextDay, saveBig3, saveBlock, topZ, type Big3Item, type Day, type Meal, type Sticker } from '@/domain/day';
import { nextPayday } from '@/domain/payday';
import { useBills } from '@/features/bills/use-bills';
import { useProfile } from '@/features/settings/use-profile';

import { useToday } from './use-today';

/** Changes and saves one or more dates together. Returns false if nothing was changed or it could not be saved. */
export type EditDays = (dates: PlannerDate[], change: (...days: Day[]) => Day[] | null) => boolean;

/** Reads each date from the database once, then keeps it, so a swipe reads only the one new day. */
function openDays(db: Db, onChange: () => void) {
  const days: Days = {};
  const dayOf = (date: PlannerDate) => (days[date] ??= loadDay(db, date));
  const planned: Record<Period, Set<PlannerDate>> = {};
  const plannedIn = (period: Period) => (planned[period] ??= loadPlannedDates(db, period));
  const edit: EditDays = (dates, change) => {
    let changed = false;
    const saved = trySave(() => {
      const before = dates.map(dayOf);
      const after = change(...before);
      if (!after) return;
      const byDate = (list: Day[]): Days => Object.fromEntries(dates.map((d, i) => [d, list[i]]));
      saveDays(db, byDate(before), byDate(after));
      Object.assign(days, byDate(after));
      for (const date of dates) delete planned[periodOf(date)];
      changed = true;
      onChange();
    });
    return saved && changed;
  };
  return { dayOf, plannedIn, edit };
}

/** Every date's saved entries, and the date open in Today. Shared, so a change in one tab shows in the others. */
function useDaysState() {
  const db = useDb();
  const [, refresh] = useReducer((n: number) => n + 1, 0);
  const [days] = useState(() => openDays(db, refresh));
  const today = useToday();
  // null follows today, so the sheet moves on by itself after midnight.
  const [picked, setPicked] = useState<PlannerDate | null>(null);
  const openDay = useCallback((date: PlannerDate) => setPicked(date === today ? null : date), [today]);
  return { ...days, today, date: picked ?? today, openDay };
}

const DaysContext = createContext<ReturnType<typeof useDaysState> | null>(null);

export function DaysProvider({ children }: PropsWithChildren) {
  return <DaysContext value={useDaysState()}>{children}</DaysContext>;
}

export function useDays() {
  const value = use(DaysContext);
  if (!value) throw new Error('useDays needs DaysProvider');
  return value;
}

/** Null until a payday is set. Uses the same bills as the Bayarin list. */
export function usePayday(date: PlannerDate) {
  const { profile } = useProfile();
  const { bills, payments } = useBills();
  const next = nextPayday(date, profile.payday, profile.movePayday);
  return next && { nightsLeft: daysBetween(date, next), bills: billsBeforePayday(bills, payments, next) };
}

/** Everything a user can change on one date. */
export function dayActions(date: PlannerDate, edit: EditDays) {
  const update = (change: (day: Day) => Day) => edit([date], (day) => [change(day)]);
  return {
    toggleBig3: (id: string) =>
      update((day) => ({ ...day, big3: day.big3.map((i) => (i.id === id ? { ...i, done: !i.done } : i)) })),
    moveBig3: (id: string, swapWithId?: string) =>
      edit([date, addDays(date, 1)], (day, next) => moveToNextDay(day, next, id, swapWithId)),
    saveBig3: (text: string, item?: Big3Item) => {
      const saved = item ? { ...item, text } : { id: newId(), text, done: false };
      return update((day) => saveBig3(day, saved));
    },
    removeBig3: (id: string) => update((day) => ({ ...day, big3: day.big3.filter((i) => i.id !== id) })),
    saveBlock: (hour: number, text: string) => update((day) => saveBlock(day, hour, text)),
    saveMeal: (meal: Meal, text: string) => update((day) => ({ ...day, meals: { ...day.meals, [meal]: text } })),
    addDrink: (drink: 'tubig' | 'kape', amount: 1 | -1) =>
      update((day) => ({ ...day, [drink]: Math.max(0, day[drink] + amount) })),
    addSticker: (sticker: Pick<Sticker, 'art' | 'xRatio' | 'yRatio'>) => {
      const id = newId();
      return update((day) => ({ ...day, stickers: [...day.stickers, { ...sticker, id, scale: 1, rotation: 0, zIndex: topZ(day.stickers) }] }));
    },
    placeSticker: (id: string, change: Partial<Sticker>) =>
      update((day) => ({ ...day, stickers: day.stickers.map((s) => (s.id === id ? { ...s, ...change } : s)) })),
    bringToFront: (id: string) =>
      update((day) => ({ ...day, stickers: day.stickers.map((s) => (s.id === id ? { ...s, zIndex: topZ(day.stickers) } : s)) })),
    removeSticker: (id: string) => update((day) => ({ ...day, stickers: day.stickers.filter((s) => s.id !== id) })),
    restoreSticker: (sticker: Sticker) => update((day) => ({ ...day, stickers: [...day.stickers, sticker] })),
  };
}

import { useCallback, useState } from 'react';

import { addDays, daysBetween, type PlannerDate } from '@/domain/dates';
import { moveToNextDay, saveBig3, saveBlock, topZ, type Big3Item, type Day, type Meal, type Sticker } from '@/domain/day';
import { nextPayday } from '@/domain/payday';
import { useProfile } from '@/features/settings/use-profile';
import { sampleBills, sampleDay } from '@/mocks/sample-days';

type Days = Record<PlannerDate, Day>;

/** Changes one or more dates together. Returning null changes nothing. */
export type EditDays = (dates: PlannerDate[], change: (...days: Day[]) => Day[] | null) => void;

let lastId = 0;
// shortcut: unique only while the app is open, switch to UUIDs when SQLite arrives
const newId = () => `new-${++lastId}`;

/** Every date's entries. In memory only, over sample data tied to `openedOn`. */
export function useDays(openedOn: PlannerDate) {
  const [changed, setChanged] = useState<Days>({});
  const read = useCallback((days: Days, date: PlannerDate) => days[date] ?? sampleDay(daysBetween(openedOn, date)), [openedOn]);

  const edit: EditDays = useCallback(
    (dates, change) =>
      setChanged((days) => {
        const next = change(...dates.map((d) => read(days, d)));
        return next ? { ...days, ...Object.fromEntries(dates.map((d, i) => [d, next[i]])) } : days;
      }),
    [read],
  );
  return { dayOf: (date: PlannerDate) => read(changed, date), edit };
}

/** Null until a payday is set. The payday is real, the bills are still sample data. */
export function usePayday(date: PlannerDate) {
  const { profile } = useProfile();
  const next = nextPayday(date, profile.payday, profile.movePayday);
  return next && { nightsLeft: daysBetween(date, next), bills: sampleBills };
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
      update((day) => saveBig3(day, saved));
    },
    removeBig3: (id: string) => update((day) => ({ ...day, big3: day.big3.filter((i) => i.id !== id) })),
    saveBlock: (hour: number, text: string) => update((day) => saveBlock(day, hour, text)),
    saveMeal: (meal: Meal, text: string) => update((day) => ({ ...day, meals: { ...day.meals, [meal]: text } })),
    addDrink: (drink: 'tubig' | 'kape', amount: 1 | -1) =>
      update((day) => ({ ...day, [drink]: Math.max(0, day[drink] + amount) })),
    addSticker: (sticker: Pick<Sticker, 'art' | 'xRatio' | 'yRatio'>) => {
      const id = newId();
      update((day) => ({ ...day, stickers: [...day.stickers, { ...sticker, id, scale: 1, rotation: 0, zIndex: topZ(day.stickers) }] }));
    },
    placeSticker: (id: string, change: Partial<Sticker>) =>
      update((day) => ({ ...day, stickers: day.stickers.map((s) => (s.id === id ? { ...s, ...change } : s)) })),
    bringToFront: (id: string) =>
      update((day) => ({ ...day, stickers: day.stickers.map((s) => (s.id === id ? { ...s, zIndex: topZ(day.stickers) } : s)) })),
    removeSticker: (id: string) => update((day) => ({ ...day, stickers: day.stickers.filter((s) => s.id !== id) })),
    restoreSticker: (sticker: Sticker) => update((day) => ({ ...day, stickers: [...day.stickers, sticker] })),
  };
}

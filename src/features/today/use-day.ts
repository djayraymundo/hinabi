import { useState } from 'react';

import { addDays, daysBetween, type PlannerDate } from '@/domain/dates';
import { moveToNextDay, type Day, type Sticker } from '@/domain/day';
import { sampleDay, samplePayday } from '@/mocks/sample-days';

type Days = Record<PlannerDate, Day>;

/** Everything the Today sheet needs for one date. In memory only, over sample data. */
export function useDay(date: PlannerDate, today: PlannerDate) {
  // Sample days stay tied to the date the app opened, even if midnight passes.
  const [firstDay] = useState(today);
  const [changed, setChanged] = useState<Days>({});
  const read = (days: Days, d: PlannerDate) => days[d] ?? sampleDay(daysBetween(firstDay, d));

  const update = (change: (day: Day) => Day) => setChanged((days) => ({ ...days, [date]: change(read(days, date)) }));
  const nextDate = addDays(date, 1);

  return {
    day: read(changed, date),
    nextDay: read(changed, nextDate),
    payday: samplePayday(daysBetween(firstDay, date)),
    toggleBig3: (id: string) =>
      update((day) => ({ ...day, big3: day.big3.map((i) => (i.id === id ? { ...i, done: !i.done } : i)) })),
    moveBig3: (id: string, swapWithId?: string) =>
      setChanged((days) => {
        const moved = moveToNextDay(read(days, date), read(days, nextDate), id, swapWithId);
        return moved ? { ...days, [date]: moved[0], [nextDate]: moved[1] } : days;
      }),
    addDrink: (drink: 'tubig' | 'kape', amount: 1 | -1) =>
      update((day) => ({ ...day, [drink]: Math.max(0, day[drink] + amount) })),
    addSticker: (sticker: Pick<Sticker, 'art' | 'xRatio' | 'yRatio'>) =>
      update((day) => ({
        ...day,
        stickers: [
          ...day.stickers,
          { ...sticker, id: `${sticker.art}-${day.stickers.length}`, scale: 1, rotation: 0, zIndex: day.stickers.length },
        ],
      })),
  };
}

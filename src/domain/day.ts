export type Big3Item = { id: string; text: string; done: boolean };
export type TimeBlock = { hour: number; text: string };
export type Meal = 'almusal' | 'tanghalian' | 'merienda' | 'hapunan';

export type Sticker = {
  id: string;
  art: string;
  /** Centre of the sticker, as a share of the fixed-ratio page. */
  xRatio: number;
  yRatio: number;
  scale: number;
  rotation: number;
  zIndex: number;
};

export type Day = {
  big3: Big3Item[];
  blocks: TimeBlock[];
  meals: Record<Meal, string>;
  tubig: number;
  kape: number;
  stickers: Sticker[];
};

export const BIG3_MAX = 3;

/**
 * Moves an unfinished Big 3 item to the next day. When that day is full, `swapWithId` names the
 * item to trade places with, so nothing the user wrote is lost. Returns null if no move is possible.
 */
export function moveToNextDay(day: Day, next: Day, id: string, swapWithId?: string): [Day, Day] | null {
  const item = day.big3.find((i) => i.id === id);
  if (!item) return null;

  if (next.big3.length < BIG3_MAX) {
    return [
      { ...day, big3: day.big3.filter((i) => i.id !== id) },
      { ...next, big3: [...next.big3, item] },
    ];
  }

  const other = next.big3.find((i) => i.id === swapWithId);
  if (!other) return null;
  return [
    { ...day, big3: day.big3.map((i) => (i.id === id ? other : i)) },
    { ...next, big3: next.big3.map((i) => (i.id === swapWithId ? item : i)) },
  ];
}

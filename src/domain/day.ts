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

/** Edits the item with `id`, or adds a new one when there is still room. */
export function saveBig3(day: Day, item: Big3Item): Day {
  if (day.big3.some((i) => i.id === item.id)) return { ...day, big3: day.big3.map((i) => (i.id === item.id ? item : i)) };
  return day.big3.length < BIG3_MAX ? { ...day, big3: [...day.big3, item] } : day;
}

/** One plan per hour. Empty text clears the hour. */
export function saveBlock(day: Day, hour: number, text: string): Day {
  if (day.blocks.some((b) => b.hour === hour)) {
    return { ...day, blocks: text ? day.blocks.map((b) => (b.hour === hour ? { hour, text } : b)) : day.blocks.filter((b) => b.hour !== hour) };
  }
  return text ? { ...day, blocks: [...day.blocks, { hour, text }] } : day;
}

export const MEALS: Meal[] = ['almusal', 'tanghalian', 'merienda', 'hapunan'];

export const nextEmptyMeal = (meals: Day['meals']): Meal | undefined => MEALS.find((meal) => !meals[meal]);

/** One above every sticker on the day. */
export const topZ = (stickers: Sticker[]): number => Math.max(-1, ...stickers.map((s) => s.zIndex)) + 1;

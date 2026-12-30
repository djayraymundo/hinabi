export type Slot = { top: number; height: number; free: boolean };

const CLEARANCE = 80;

/**
 * Where a new sticker lands: the first gap of two free hours at or below `from`, so it does not
 * cover an entry or a button. Falls back to earlier gaps, then to any single free hour.
 */
export function findLanding(slots: Slot[], stickerYs: number[], from: number): number | null {
  const pairs = slots.flatMap((s, i) => (s.free && slots[i + 1]?.free ? [s.top + s.height] : []));
  const singles = slots.flatMap((s) => (s.free ? [s.top + s.height / 2] : []));
  const open = (y: number) => stickerYs.every((other) => Math.abs(other - y) >= CLEARANCE);
  const below = (y: number) => y >= from;

  for (const spots of [pairs, singles]) {
    const spot = spots.find((y) => below(y) && open(y)) ?? spots.findLast(open);
    if (spot !== undefined) return spot;
  }
  return pairs.find(below) ?? pairs.at(-1) ?? singles.at(-1) ?? null;
}

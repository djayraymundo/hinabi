import { TAP } from '../../theme/spacing.ts';

export const GAP = 4;
/** Border and padding on each side of a box. */
export const INSET = 6;
/** Room for "Miyerkules" beside "Ngayon", or "Setyembre 30" beside "+2 pa". */
const MIN_TEXT_WIDTH = 138;

/** Every line in a box has this height, so what fits can be worked out before drawing. */
export const lineHeight = (fontScale: number) => Math.ceil(20 * fontScale);

/** A Big 3 row: a full tap target, with room for two lines of text. */
export const big3Height = (fontScale: number) => Math.max(TAP, 2 * lineHeight(fontScale));

/** One of 8 equal boxes, 2 across and 4 down. */
export const gridBox = (width: number, height: number) => ({ width: (width - 3 * GAP) / 2, height: (height - 5 * GAP) / 4 });

/** Whether a box has room for the day, the date, and at least one Big 3. */
export const fitsGrid = (box: { width: number; height: number }, fontScale: number) =>
  box.width - 2 * INSET >= MIN_TEXT_WIDTH * fontScale && box.height - 2 * INSET >= 2 * lineHeight(fontScale) + big3Height(fontScale);

/** How many of `heights`, in order, fit whole in `space`. */
export function fitCount(heights: number[], space: number): number {
  let used = 0;
  const tooMuch = heights.findIndex((height) => (used += height) > space);
  return tooMuch === -1 ? heights.length : tooMuch;
}

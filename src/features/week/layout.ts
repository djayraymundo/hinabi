export const GAP = 4;
/** Border and padding on each side of a box. */
export const INSET = 6;
/** Room for "Miyerkules" beside "Ngayon", or "Setyembre 30" beside "+2 pa". */
const MIN_TEXT_WIDTH = 138;

/** Every line in a box has this height, so what fits can be worked out before drawing. */
export const lineHeight = (fontScale: number) => Math.ceil(20 * fontScale);

/** One of 8 equal boxes, 2 across and 4 down. */
export const gridBox = (width: number, height: number) => ({ width: (width - 3 * GAP) / 2, height: (height - 5 * GAP) / 4 });

/** How many whole lines fit in a box. */
export const linesIn = (boxHeight: number, fontScale: number) => Math.max(0, Math.floor((boxHeight - 2 * INSET) / lineHeight(fontScale)));

/** Whether a box has room for the day, the date, and at least two more lines. */
export const fitsGrid = (box: { width: number; height: number }, fontScale: number) =>
  box.width - 2 * INSET >= MIN_TEXT_WIDTH * fontScale && linesIn(box.height, fontScale) >= 4;

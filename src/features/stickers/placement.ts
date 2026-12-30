import type { Sticker } from '@/domain/day';

// Runs on the UI thread during gestures, so every function here is a worklet.

export type Placement = Pick<Sticker, 'xRatio' | 'yRatio' | 'scale' | 'rotation'>;

export const MIN_SCALE = 0.6;
export const MAX_SCALE = 3;

const clamp = (n: number, min: number, max: number) => {
  'worklet';
  return Math.min(max, Math.max(min, n));
};

/** The centre always stays on the page, so a sticker can never be lost off an edge. */
export function moveBy(p: Placement, dxRatio: number, dyRatio: number): Placement {
  'worklet';
  return { ...p, xRatio: clamp(p.xRatio + dxRatio, 0, 1), yRatio: clamp(p.yRatio + dyRatio, 0, 1) };
}

export function resizeBy(p: Placement, factor: number): Placement {
  'worklet';
  return { ...p, scale: clamp(p.scale * factor, MIN_SCALE, MAX_SCALE) };
}

export function rotateBy(p: Placement, degrees: number): Placement {
  'worklet';
  return { ...p, rotation: (p.rotation + degrees) % 360 };
}

/** Whether a touch, measured from the sticker's centre in dp, is on the resized and rotated sticker. */
export function isOnSticker(dx: number, dy: number, p: Placement, width: number, height: number, slop: number): boolean {
  'worklet';
  const angle = (-p.rotation * Math.PI) / 180;
  const x = dx * Math.cos(angle) - dy * Math.sin(angle);
  const y = dx * Math.sin(angle) + dy * Math.cos(angle);
  return Math.abs(x) <= (width * p.scale) / 2 + slop && Math.abs(y) <= (height * p.scale) / 2 + slop;
}

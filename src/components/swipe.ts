/** Share of the page a swipe has to cover, counting where its speed would carry it. */
const TURN_AT = 0.35;
const GLIDE_SECONDS = 0.2;

/** Which way a released swipe turns the page: 1 is the next day, -1 the previous, 0 stays. */
export function turnPage(dx: number, velocityX: number, width: number): -1 | 0 | 1 {
  'worklet';
  const reach = dx + velocityX * GLIDE_SECONDS;
  // Flicking back towards the start cancels the turn.
  if (dx * reach <= 0 || Math.abs(reach) < width * TURN_AT) return 0;
  return dx < 0 ? 1 : -1;
}

const FAST = 800; // px per second

/**
 * The spring for a released page. One stiff enough for a flick yanks a slow page to many times its speed,
 * so slow releases get a softer one. Never bounces at any speed.
 */
export function settleSpring(velocityX: number) {
  'worklet';
  const pull = 9 + 6 * Math.min(1, Math.abs(velocityX) / FAST);
  // At mass 4 this damping is exactly critical. A flick gets Reanimated's default, 900 and 120.
  return { mass: 4, stiffness: 4 * pull * pull, damping: 8 * pull, velocity: velocityX, overshootClamping: true };
}

/** Finger travel past the bottom that opens the next day, in dp. */
export const PULL_AT_BOTTOM = 70;
/** Longer at the top, since every day opens there and a downward swipe is easy to make by accident. */
export const PULL_AT_TOP = 120;
/** Moving back this far from the furthest point cancels the pull. */
const PULL_BACK = 15;
/** At the bottom only, a flick this long and this fast (dp per second) also counts. */
const FLICK_AT = 25;
const FLICK_SPEED = 500;

/** How far a pull has come, from 0 to 1. */
export function pullProgress(dy: number): number {
  'worklet';
  return Math.min(1, Math.abs(dy) / (dy < 0 ? PULL_AT_BOTTOM : PULL_AT_TOP));
}

/** How far the page stretches for this much finger travel. Follows at about half speed, then less and less. */
export function pullStretch(dy: number, height: number): number {
  'worklet';
  return (Math.sign(dy) * height * Math.abs(dy) * 0.55) / (Math.abs(dy) * 0.55 + height);
}

/**
 * Where a pull past the end of a page stands. Positive is the next day, negative the previous.
 * 0 is no pull, 1 is still short, and 2 changes the day on release. `furthest` is the largest `dy` so far.
 */
export function pullStage(dy: number, furthest: number, fromTop: boolean, fromBottom: boolean): -2 | -1 | 0 | 1 | 2 {
  'worklet';
  if (dy === 0 || !(dy < 0 ? fromBottom : fromTop)) return 0;
  const ready = pullProgress(dy) === 1 && Math.abs(furthest - dy) < PULL_BACK;
  if (dy < 0) return ready ? 2 : 1;
  return ready ? -2 : -1;
}

/** Which way a released pull changes the day: 1 is the next day, -1 the previous, 0 stays. */
export function pullTurn(dy: number, furthest: number, velocityY: number, fromTop: boolean, fromBottom: boolean): -1 | 0 | 1 {
  'worklet';
  const stage = pullStage(dy, furthest, fromTop, fromBottom);
  if (stage === 0 || Math.abs(furthest - dy) >= PULL_BACK) return 0;
  const speed = velocityY * Math.sign(dy); // below 0 is moving back
  const turns = Math.abs(stage) === 2 ? speed > -FLICK_SPEED : dy < 0 && Math.abs(dy) >= FLICK_AT && speed >= FLICK_SPEED;
  if (!turns) return 0;
  return stage > 0 ? 1 : -1;
}

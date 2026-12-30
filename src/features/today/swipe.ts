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

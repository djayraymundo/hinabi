import { useEffect, useRef, type PropsWithChildren, type ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withSpring, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { settleSpring, turnPage } from './swipe';

type Props = {
  /** The open page's fixed place in one long row, so nothing jumps when the page changes mid-swipe. */
  index: number;
  enabled?: boolean;
  /** Set to turn pages of this height up and down, instead of sideways. */
  height?: number;
  /** 1 is the next page, -1 the previous. */
  onTurn: (by: number) => void;
  /** Draws the open page (0) and the one on each side (-1 and 1). */
  children: (offset: number) => ReactNode;
};

/** Full-width pages that turn with a swipe, sideways unless `height` is set. */
export function SwipePager({ index, enabled = true, height, onTurn, children }: Props) {
  const { width } = useWindowDimensions();
  const vertical = height !== undefined;
  const size = height ?? width;
  const row = useSharedValue(-index * size);
  const settled = useRef({ index, size });
  useEffect(() => {
    const from = settled.current;
    settled.current = { index, size };
    const next = -index * size;
    // After a swipe this is the spring already running, which simply carries on.
    if (from.size === size && Math.abs(from.index - index) === 1) row.set(withSpring(next, { overshootClamping: true }));
    else if (from.size !== size || from.index !== index) row.set(next);
  }, [index, size, row]);

  const grabbedAt = useSharedValue(0);
  const swipe = usePanGesture({
    enabled,
    maxPointers: 1,
    // Sideways pages scroll up and down, so 5 up or down before 10 across leaves the touch to scrolling.
    activeOffsetX: vertical ? undefined : [-10, 10],
    failOffsetY: vertical ? undefined : [-5, 5],
    activeOffsetY: vertical ? [-10, 10] : undefined,
    onActivate: (e) => {
      // Picks the row up where it is, even while it is still settling.
      cancelAnimation(row);
      grabbedAt.set(row.get() - (vertical ? e.translationY : e.translationX));
    },
    onUpdate: (e) => {
      const at = grabbedAt.get() + (vertical ? e.translationY : e.translationX);
      // Only the pages on each side are ready.
      row.set(Math.min((1 - index) * size, Math.max((-1 - index) * size, at)));
    },
    onDeactivate: (e) => {
      const velocity = vertical ? e.velocityY : e.velocityX;
      const turn = e.canceled ? 0 : turnPage(row.get() + index * size, velocity, size);
      row.set(withSpring(-(index + turn) * size, settleSpring(velocity)));
      if (turn !== 0) scheduleOnRN(onTurn, turn);
    },
  });

  return (
    <GestureDetector gesture={swipe}>
      <View style={styles.fill} collapsable={false}>
        {[-1, 0, 1].map((offset) => (
          <PageSlot key={index + offset} row={row} at={(index + offset) * size} vertical={vertical} current={offset === 0}>
            {children(offset)}
          </PageSlot>
        ))}
      </View>
    </GestureDetector>
  );
}

type SlotProps = PropsWithChildren<{ row: SharedValue<number>; at: number; vertical: boolean; current: boolean }>;

/** Moves each page by itself, so touches always land inside its bounds. */
function PageSlot({ row, at, vertical, current, children }: SlotProps) {
  const style = useAnimatedStyle(() => ({ transform: [vertical ? { translateY: row.get() + at } : { translateX: row.get() + at }] }));
  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, style]}
      accessibilityElementsHidden={!current}
      importantForAccessibility={current ? 'auto' : 'no-hide-descendants'}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, overflow: 'hidden' },
});

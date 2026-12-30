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
  /** 1 is the next page, -1 the previous. */
  onTurn: (by: number) => void;
  /** Draws the open page (0) and the one on each side (-1 and 1). */
  children: (offset: number) => ReactNode;
};

/** Full-width pages that turn with a sideways swipe. */
export function SwipePager({ index, enabled = true, onTurn, children }: Props) {
  const { width } = useWindowDimensions();
  const row = useSharedValue(-index * width);
  const settled = useRef({ index, width });
  useEffect(() => {
    const from = settled.current;
    settled.current = { index, width };
    const next = -index * width;
    // After a swipe this is the spring already running, which simply carries on.
    if (from.width === width && Math.abs(from.index - index) === 1) row.set(withSpring(next, { overshootClamping: true }));
    else if (from.width !== width || from.index !== index) row.set(next);
  }, [index, width, row]);

  const grabbedAt = useSharedValue(0);
  const swipe = usePanGesture({
    enabled,
    maxPointers: 1,
    // Clearly sideways only: 5 up or down before 10 across leaves the touch to scrolling.
    activeOffsetX: [-10, 10],
    failOffsetY: [-5, 5],
    onActivate: (e) => {
      // Picks the row up where it is, even while it is still settling.
      cancelAnimation(row);
      grabbedAt.set(row.get() - e.translationX);
    },
    onUpdate: (e) => {
      const at = grabbedAt.get() + e.translationX;
      // Only the pages on each side are ready.
      row.set(Math.min((1 - index) * width, Math.max((-1 - index) * width, at)));
    },
    onDeactivate: (e) => {
      const turn = e.canceled ? 0 : turnPage(row.get() + index * width, e.velocityX, width);
      row.set(withSpring(-(index + turn) * width, settleSpring(e.velocityX)));
      if (turn !== 0) scheduleOnRN(onTurn, turn);
    },
  });

  return (
    <GestureDetector gesture={swipe}>
      <View style={styles.fill} collapsable={false}>
        {[-1, 0, 1].map((offset) => (
          <PageSlot key={index + offset} row={row} left={(index + offset) * width} current={offset === 0}>
            {children(offset)}
          </PageSlot>
        ))}
      </View>
    </GestureDetector>
  );
}

type SlotProps = PropsWithChildren<{ row: SharedValue<number>; left: number; current: boolean }>;

/** Moves each page by itself, so touches always land inside its bounds. */
function PageSlot({ row, left, current, children }: SlotProps) {
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: row.get() + left }] }));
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

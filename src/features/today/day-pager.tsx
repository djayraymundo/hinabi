import { Fragment, useEffect, useMemo, type PropsWithChildren, type ReactNode } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import Animated, { ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';

import { settleSpring } from '@/components/swipe';

const FADE_MS = 180;

/** Where the column of days stands, counted in pages. -2 means the page at place 2 fills the screen. */
export type DaySlide = {
  row: SharedValue<number>;
  /** Where the row is heading, so a pull that already started the slide is not started again. */
  target: SharedValue<number>;
  fade: SharedValue<number>;
  /** Page height. */
  height: SharedValue<number>;
  reducedMotion: boolean;
};

/** Moves the column to a place from wherever it is now. `velocity` is in dp per second. */
export function slideTo({ row, target, fade, height, reducedMotion }: DaySlide, place: number, velocity: number) {
  'worklet';
  const changed = target.get() !== -place;
  target.set(-place);
  if (reducedMotion && changed) {
    row.set(-place);
    fade.set(0);
    fade.set(withTiming(1, { duration: FADE_MS, reduceMotion: ReduceMotion.Never }));
    return;
  }
  row.set(withSpring(-place, { ...settleSpring(velocity), velocity: velocity / height.get() }));
}

type Props = {
  /** The open day's fixed place in the column. Changing it by one slides there. */
  place: number;
  /** Draws the open day (0) and the one on each side (-1 and 1), so each is ready before it moves. */
  children: (offset: number, slide: DaySlide) => ReactNode;
};

/** The days in one column. The open day and the next one always move together. */
export function DayPager({ place, children }: Props) {
  const height = useSharedValue(useWindowDimensions().height);
  const reducedMotion = useReducedMotion();
  const row = useSharedValue(-place);
  const target = useSharedValue(-place);
  const fade = useSharedValue(1);
  const slide = useMemo(() => ({ row, target, fade, height, reducedMotion }), [row, target, fade, height, reducedMotion]);

  // The arrows and the date picker start here. After a pull the slide is already running.
  useEffect(() => {
    if (slide.target.get() !== -place) slideTo(slide, place, 0);
  }, [slide, place]);

  const fadeStyle = useAnimatedStyle(() => ({ opacity: fade.get() }));
  return (
    <Animated.View style={[styles.fill, fadeStyle]} onLayout={(e) => height.set(e.nativeEvent.layout.height)}>
      {[-1, 0, 1].map((offset) => <Fragment key={place + offset}>{children(offset, slide)}</Fragment>)}
    </Animated.View>
  );
}

type SlotProps = PropsWithChildren<{ slide: DaySlide; place: number; current: boolean }>;

/** Moves one day by itself, so touches always land inside its bounds. */
export function DaySlot({ slide, place, current, children }: SlotProps) {
  const { row, height } = slide;
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: (row.get() + place) * height.get() }] }));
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

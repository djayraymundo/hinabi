import { useEffect, useState, type PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, useNativeGesture, usePanGesture, useSimultaneousGestures } from 'react-native-gesture-handler';
import Animated, { cancelAnimation, scrollTo, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, type AnimatedRef, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { AppText } from '@/components/app-text';
import { pullProgress, pullStage, pullStretch, pullTurn } from '@/components/swipe';
import { useSwipeLocked } from '@/components/swipe-lock';
import { addDays, type PlannerDate } from '@/domain/dates';
import { t } from '@/i18n';
import { colors, spacing, TAP } from '@/theme';

import { slideTo, type DaySlide } from './day-pager';

/** Allows for rounded scroll positions. */
const EDGE = 4;
/** Long enough for a day to slide out of view. */
const GONE_MS = 1000;

type Props = PropsWithChildren<{
  scroller: AnimatedRef<Animated.ScrollView>;
  slide: DaySlide;
  place: number;
  current: boolean;
  date: PlannerDate;
  today: PlannerDate;
  scrollY: SharedValue<number>;
  height: SharedValue<number>;
  minHeight: number;
  scrollEnabled: boolean;
  onGoTo: (date: PlannerDate) => void;
}>;

/** Scrolls one day. A pull past the bottom opens the next day, and past the top the previous one. */
export function DayScroll({ scroller, slide, place, current, date, today, scrollY, height, minHeight, scrollEnabled, onGoTo, children }: Props) {
  const locked = useSwipeLocked();
  // See pullStage. Changes only a few times in one pull.
  const [stage, setStage] = useState(0);
  const shown = useSharedValue(0);
  const contentHeight = useSharedValue(0);
  const start = useSharedValue({ y: 0, top: false, bottom: false });
  const pulled = useSharedValue(0);
  const furthest = useSharedValue(0);
  // Set while a pull moves the page: where the finger was, and how far the page was from its place.
  const grab = useSharedValue<{ dy: number; row: number } | null>(null);

  // Every day opens at its top, so one that was left is wound back once it is out of view.
  useEffect(() => {
    const toTop = () => scroller.current?.scrollTo({ y: 0, animated: false });
    if (current) return toTop();
    const timer = setTimeout(toTop, GONE_MS);
    return () => clearTimeout(timer);
  }, [current, scroller]);

  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.set(e.contentOffset.y);
  });

  const turn = (by: number) => onGoTo(addDays(date, by));
  const hintStyle = useAnimatedStyle(() => ({ opacity: 0.4 + 0.6 * pullProgress(pulled.get()) }));
  const show = (next: number) => {
    'worklet';
    if (next === shown.get()) return;
    shown.set(next);
    scheduleOnRN(setStage, next);
  };

  // The same settings Gesture Handler gives its own ScrollView.
  const scroll = useNativeGesture({ disallowInterruption: true, shouldCancelWhenOutside: false });
  const pull = usePanGesture({
    enabled: current && !locked,
    maxPointers: 1,
    activeOffsetY: [-10, 10],
    failOffsetX: [-10, 10],
    onBegin: (e) => {
      // Decided once per touch, so the swipe that scrolls to the edge never changes the day.
      const y = scrollY.get();
      start.set({ y: e.absoluteY, top: y <= EDGE, bottom: y + height.get() >= contentHeight.get() - EDGE });
      pulled.set(0);
      furthest.set(0);
    },
    onUpdate: (e) => {
      const { y, top, bottom } = start.get();
      // Measured from the touch itself, since translation can start only once the gesture activates.
      const dy = e.absoluteY - y;
      pulled.set(dy);
      if (dy * furthest.get() <= 0 || Math.abs(dy) > Math.abs(furthest.get())) furthest.set(dy);
      const next = pullStage(dy, furthest.get(), top, bottom);
      show(next);
      if (next === 0) {
        if (grab.get()) slideTo(slide, place, 0);
        grab.set(null);
        return;
      }
      const { row, height: page } = slide;
      let held = grab.get();
      if (!held) {
        // Picks the page up where it is, even while it is still sliding in.
        cancelAnimation(row);
        held = { dy, row: row.get() + place };
        grab.set(held);
      }
      row.set(held.row - place + pullStretch(dy - held.dy, page.get()) / page.get());
      // Moving back during a pull relaxes the stretch instead of scrolling.
      const edge = dy < 0 ? Math.max(0, contentHeight.get() - height.get()) : 0;
      if (Math.abs(scrollY.get() - edge) > 0.5) scrollTo(scroller, 0, edge, false);
    },
    onDeactivate: (e) => {
      const by = e.canceled ? 0 : pullTurn(pulled.get(), furthest.get(), e.velocityY, start.get().top, start.get().bottom);
      if (!grab.get()) return;
      grab.set(null);
      // Carries on from the stretch at the finger's speed, or eases back.
      slideTo(slide, place + by, by > 0 ? Math.min(0, e.velocityY) : by < 0 ? Math.max(0, e.velocityY) : 0);
      if (by !== 0) scheduleOnRN(turn, by);
    },
    onFinalize: () => {
      if (grab.get()) slideTo(slide, place, 0);
      grab.set(null);
      show(0);
    },
  });

  return (
    <View style={styles.fill}>
      <GestureDetector gesture={useSimultaneousGestures(scroll, pull)}>
        <Animated.ScrollView
          ref={scroller}
          // The stretch is ours, so nothing springs back while the day changes.
          bounces={false}
          overScrollMode="never"
          scrollEnabled={scrollEnabled}
          onLayout={(e) => height.set(e.nativeEvent.layout.height)}
          onContentSizeChange={(_, h) => contentHeight.set(h)}
          onScroll={onScroll}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ minHeight }}
        >
          {children}
        </Animated.ScrollView>
      </GestureDetector>
      {/* Hidden from screen readers, which use the arrow buttons. */}
      {stage !== 0 && (
        <Animated.View style={[styles.hint, stage > 0 ? styles.bottom : styles.top, hintStyle]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <AppText variant="control" style={styles.hintText}>{Math.abs(stage) === 2 ? t.pullRelease : t.pullMore(date, stage, today)}</AppText>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  hint: { position: 'absolute', alignSelf: 'center', maxWidth: '90%', paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: TAP / 2, backgroundColor: colors.talong, pointerEvents: 'none' },
  hintText: { color: colors.onTalong, textAlign: 'center' },
  top: { top: spacing.md },
  // Clear of the floating buttons.
  bottom: { bottom: spacing.md + TAP + spacing.sm },
});

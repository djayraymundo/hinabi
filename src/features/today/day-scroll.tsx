import { useState, type ComponentRef, type PropsWithChildren, type Ref } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, useNativeGesture, usePanGesture, useSimultaneousGestures } from 'react-native-gesture-handler';
import Animated, { useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { AppText } from '@/components/app-text';
import { PULL_AT, pullStage, pullTurn } from '@/components/swipe';
import { useSwipeLocked } from '@/components/swipe-lock';
import { addDays, type PlannerDate } from '@/domain/dates';
import { t } from '@/i18n';
import { colors, spacing, TAP } from '@/theme';

/** Allows for rounded scroll positions. */
const EDGE = 4;

export type DayScrollRef = ComponentRef<typeof Animated.ScrollView>;

type Props = PropsWithChildren<{
  ref: Ref<DayScrollRef>;
  date: PlannerDate;
  today: PlannerDate;
  scrollY: SharedValue<number>;
  height: SharedValue<number>;
  minHeight: number;
  scrollEnabled: boolean;
  onGoTo: (date: PlannerDate) => void;
}>;

/** Scrolls one day. A pull past the bottom opens the next day, and past the top the previous one. */
export function DayScroll({ ref, date, today, scrollY, height, minHeight, scrollEnabled, onGoTo, children }: Props) {
  const locked = useSwipeLocked();
  // See pullStage. Changes only a few times in one pull.
  const [stage, setStage] = useState(0);
  const shown = useSharedValue(0);
  const contentHeight = useSharedValue(0);
  const start = useSharedValue({ y: 0, top: false, bottom: false });
  const pulled = useSharedValue(0);
  const furthest = useSharedValue(0);

  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.set(e.contentOffset.y);
  });

  const turn = (by: number) => onGoTo(addDays(date, by));
  const hintStyle = useAnimatedStyle(() => ({ opacity: Math.min(1, 0.4 + (0.6 * Math.abs(pulled.get())) / PULL_AT) }));
  const show = (next: number) => {
    'worklet';
    if (next === shown.get()) return;
    shown.set(next);
    scheduleOnRN(setStage, next);
  };

  // The same settings Gesture Handler gives its own ScrollView.
  const scroll = useNativeGesture({ disallowInterruption: true, shouldCancelWhenOutside: false });
  const pull = usePanGesture({
    enabled: !locked,
    maxPointers: 1,
    activeOffsetY: [-10, 10],
    failOffsetX: [-10, 10],
    onBegin: (e) => {
      // Decided once per touch, so the swipe that scrolls to the edge never changes the day. Bouncing past it counts as there.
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
      show(pullStage(dy, furthest.get(), top, bottom));
    },
    onDeactivate: (e) => {
      const by = e.canceled ? 0 : pullTurn(pulled.get(), furthest.get(), e.velocityY, start.get().top, start.get().bottom);
      if (by !== 0) scheduleOnRN(turn, by);
    },
    onFinalize: () => {
      show(0);
    },
  });

  return (
    <View style={styles.fill}>
      <GestureDetector gesture={useSimultaneousGestures(scroll, pull)}>
        <Animated.ScrollView
          ref={ref}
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

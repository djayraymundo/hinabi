import { useState, type ComponentRef, type PropsWithChildren, type Ref } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, useNativeGesture, usePanGesture, useSimultaneousGestures } from 'react-native-gesture-handler';
import Animated, { useAnimatedScrollHandler, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { AppText } from '@/components/app-text';
import { pullStage } from '@/components/swipe';
import { useSwipeLocked } from '@/components/swipe-lock';
import { addDays, type PlannerDate } from '@/domain/dates';
import { t } from '@/i18n';
import { colors, spacing, TAP } from '@/theme';

/** How long the page must rest before a touch counts as starting at the edge. */
const STILL_MS = 150;
/** Allows for rounded scroll positions. */
const EDGE = 2;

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
  const movedAt = useSharedValue(0);
  const start = useSharedValue({ top: false, bottom: false });

  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.set(e.contentOffset.y);
    movedAt.set(Date.now());
  });

  const turn = (by: number) => onGoTo(addDays(date, by));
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
    onBegin: () => {
      // A page still gliding or bouncing was not resting at its edge, so a fast scroll never changes the day.
      const still = Date.now() - movedAt.get() > STILL_MS;
      const y = scrollY.get();
      start.set({ top: still && y <= EDGE, bottom: still && y + height.get() >= contentHeight.get() - EDGE });
    },
    onUpdate: (e) => {
      show(pullStage(e.translationY, start.get().top, start.get().bottom));
    },
    onDeactivate: (e) => {
      if (!e.canceled && Math.abs(shown.get()) === 2) scheduleOnRN(turn, Math.sign(shown.get()));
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
        <View style={[styles.hint, stage > 0 ? styles.bottom : styles.top]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <AppText variant="control" style={styles.hintText}>{Math.abs(stage) === 2 ? t.pullRelease : t.pullMore(date, stage, today)}</AppText>
        </View>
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

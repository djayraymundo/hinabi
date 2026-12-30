import { useEffect, useRef, type ComponentRef } from 'react';
import { AccessibilityInfo, BackHandler, Pressable, StyleSheet, View } from 'react-native';
import { GestureDetector, useNativeGesture, usePanGesture } from 'react-native-gesture-handler';
import Animated, { SlideInDown, SlideOutDown, useAnimatedRef, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { AppText } from '@/components/app-text';
import { DayItems, dayLabels } from '@/components/day-items';
import { useHoldSwipes } from '@/components/swipe-lock';
import { billsDueOn } from '@/domain/bills';
import type { PlannerDate } from '@/domain/dates';
import { weekItems } from '@/domain/week';
import { useBills } from '@/features/bills/use-bills';
import { useProfile } from '@/features/settings/use-profile';
import { useDays } from '@/features/today/use-days';
import { t } from '@/i18n';
import { colors, spacing, TAP } from '@/theme';

/** The handle and title always drag the sheet, even when the list below is scrolled. */
const DRAG_TOP = 64;
const CLOSE_AT = 70;
const FLICK_AT = 20;
const FLICK_SPEED = 500;

type Props = {
  date: PlannerDate;
  maxHeight: number;
  onHeight: (height: number) => void;
  onOpenDay: (date: PlannerDate) => void;
  onClose: () => void;
};

/** One day to read, over the bottom of the month. Not a modal, so another date can still be tapped. */
export function DaySheet({ date, maxHeight, onHeight, onOpenDay, onClose }: Props) {
  const { today, dayOf } = useDays();
  const { profile } = useProfile();
  const { bills, payments } = useBills();
  const items = weekItems(dayOf(date), billsDueOn(bills, payments, date));

  useHoldSwipes(true);
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => sub.remove();
  }, [onClose]);

  const title = useRef<ComponentRef<typeof View>>(null);
  const scroller = useAnimatedRef<Animated.ScrollView>();
  const scrollY = useSharedValue(0);
  // Each date starts at its top, with the screen reader on its title.
  useEffect(() => {
    scroller.current?.scrollTo({ y: 0, animated: false });
    if (title.current) AccessibilityInfo.sendAccessibilityEvent(title.current, 'focus');
  }, [date, scroller]);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.set(e.contentOffset.y);
  });

  const down = useSharedValue(0);
  const drags = useSharedValue(false);
  const dragged = useAnimatedStyle(() => ({ transform: [{ translateY: down.get() }] }));
  // The same settings Gesture Handler gives its own ScrollView.
  const scroll = useNativeGesture({ disallowInterruption: true, shouldCancelWhenOutside: false });
  const pull = usePanGesture({
    maxPointers: 1,
    activeOffsetY: 10,
    failOffsetY: -10,
    failOffsetX: [-20, 20],
    simultaneousWith: scroll,
    onBegin: (e) => {
      // Decided once per touch, so scrolling back to the top never closes the sheet.
      drags.set(scrollY.get() <= 1 || e.y < DRAG_TOP);
    },
    onUpdate: (e) => {
      if (drags.get()) down.set(Math.max(0, e.translationY));
    },
    onDeactivate: (e) => {
      if (!drags.get()) return;
      const flicked = e.translationY > FLICK_AT && e.velocityY > FLICK_SPEED;
      const closes = !e.canceled && e.velocityY > -FLICK_SPEED && (e.translationY > CLOSE_AT || flicked);
      if (closes) scheduleOnRN(onClose);
      else down.set(withTiming(0));
    },
  });

  return (
    <Animated.View entering={SlideInDown.duration(220)} exiting={SlideOutDown.duration(220)} onLayout={(e) => onHeight(e.nativeEvent.layout.height)} style={[styles.place, { maxHeight }]}>
      <GestureDetector gesture={pull}>
        <Animated.View style={[styles.sheet, dragged]} onAccessibilityEscape={onClose} collapsable={false}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <View ref={title} accessible accessibilityRole="header" accessibilityLabel={t.date(date)} style={styles.fill}>
              <AppText variant="heading">{t.date(date)}</AppText>
            </View>
            <Pressable accessibilityRole="button" onPress={onClose} style={({ pressed }) => [styles.close, pressed && styles.pressed]}>
              <AppText variant="control">{t.close}</AppText>
            </Pressable>
          </View>
          <GestureDetector gesture={scroll}>
            <Animated.ScrollView ref={scroller} onScroll={onScroll} scrollEventThrottle={16} bounces={false} overScrollMode="never" style={styles.body} contentContainerStyle={styles.list}>
              {dayLabels(date, profile).map(({ text, color }) => <AppText key={text} variant="bodyBold" style={{ color }}>{text}</AppText>)}
              <DayItems items={items} past={date < today} />
              {items.length === 0 && <AppText variant="empty">{t.dayEmpty}</AppText>}
            </Animated.ScrollView>
          </GestureDetector>
          <Pressable accessibilityRole="button" onPress={() => onOpenDay(date)} style={({ pressed }) => [styles.open, pressed && styles.pressed]}>
            <AppText variant="control" style={styles.openText}>{t.openTheDay}</AppText>
          </Pressable>
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  place: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  sheet: { flexShrink: 1, backgroundColor: colors.straw, paddingHorizontal: spacing.ml, paddingBottom: spacing.ms, borderTopWidth: 1, borderColor: colors.line, boxShadow: `0 -2px 8px ${colors.shade}` },
  handle: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, marginTop: spacing.sm, backgroundColor: colors.line },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  close: { minHeight: TAP, minWidth: TAP, justifyContent: 'center', alignItems: 'flex-end' },
  body: { flexGrow: 0, flexShrink: 1 },
  list: { gap: spacing.xs, paddingBottom: spacing.ms },
  open: { minHeight: TAP, alignItems: 'center', justifyContent: 'center', borderRadius: TAP / 2, backgroundColor: colors.talong, paddingHorizontal: spacing.lg },
  openText: { color: colors.onTalong },
  pressed: { opacity: 0.7 },
});

import { useRouter } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { AccessibilityInfo, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { AppText } from '@/components/app-text';
import { Icon } from '@/components/icon';
import { BAND_HEIGHT, StrawPaper, WovenBand } from '@/components/woven';
import { addDays, type PlannerDate } from '@/domain/dates';
import { stickerArt } from '@/features/stickers/art';
import { findLanding } from '@/features/stickers/landing';
import { PAGE_ASPECT, StickerLayer } from '@/features/stickers/sticker-layer';
import { StickerTray } from '@/features/stickers/sticker-tray';
import { t } from '@/i18n';
import { sampleMealChips } from '@/mocks/sample-days';
import { colors, spacing, TAP } from '@/theme';

import { Big3 } from './big3';
import { DayPicker } from './day-picker';
import { DrinkCounter } from './drink-counter';
import { Hours, HOURS } from './hours';
import { Meals } from './meals';
import { useDay } from './use-day';
import { useToday } from './use-today';

const SWIPE_DISTANCE = 60;
const SWIPE_SPEED = 600;

export function TodayScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const reducedMotion = useReducedMotion();

  const today = useToday();
  // null follows today, so the sheet moves on by itself after midnight.
  const [picked, setPicked] = useState<PlannerDate | null>(null);
  const date = picked ?? today;
  const { day, nextDay, payday, toggleBig3, moveBig3, addDrink, addSticker } = useDay(date, today);

  const [open, setOpen] = useState<'stickers' | 'date' | null>(null);
  const close = () => setOpen(null);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const view = useRef({ scrollY: 0, height: 0, hoursTop: 0, slots: [] as { top: number; height: number }[] });

  const goTo = (next: PlannerDate) => {
    view.current.scrollY = 0;
    setPicked(next === today ? null : next);
    AccessibilityInfo.announceForAccessibility(t.date(next));
  };
  const step = (days: 1 | -1) => goTo(addDays(date, days));

  const slide = useSharedValue(0);
  const slideStyle = useAnimatedStyle(() => ({ transform: [{ translateX: slide.get() }] }));
  const swipe = usePanGesture({
    activeOffsetX: [-24, 24],
    failOffsetY: [-14, 14],
    onUpdate: (e) => {
      'worklet';
      if (!reducedMotion) slide.set(e.translationX * 0.35);
    },
    onDeactivate: (e) => {
      'worklet';
      const far = Math.abs(e.translationX) > SWIPE_DISTANCE || Math.abs(e.velocityX) > SWIPE_SPEED;
      if (!e.canceled && far) scheduleOnRN(step, e.translationX < 0 ? 1 : -1);
    },
    onFinalize: () => {
      'worklet';
      slide.set(reducedMotion ? 0 : withTiming(0, { duration: 180 }));
    },
  });

  const pickSticker = (art: string) => {
    close();
    const { scrollY, height, hoursTop, slots } = view.current;
    const pageHeight = width * PAGE_ASPECT;
    const slotsOnPage = slots.map(({ top, height: h }, i) => ({
      top: top + hoursTop,
      height: h,
      free: !day.blocks.some((b) => b.hour === HOURS[i]),
    }));
    const y = findLanding(slotsOnPage, day.stickers.map((s) => s.yRatio * pageHeight), scrollY) ?? scrollY + height / 2;
    addSticker({ art, xRatio: 0.76 - (day.stickers.length % 3) * 0.04, yRatio: y / pageHeight });
    // Bring it into view, clear of the floating buttons.
    if (y < scrollY + 60 || y > scrollY + height - 130) scroll.current?.scrollTo({ y: Math.max(0, y - height / 2), animated: !reducedMotion });
    AccessibilityInfo.announceForAccessibility(t.stickerAdded(stickerArt[art].name));
  };

  return (
    // The top inset covers the status bar and the camera cutout, so the band always starts below both.
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <StrawPaper />
      <GestureDetector gesture={swipe}>
        <Animated.View style={[styles.fill, slideStyle]}>
          <ScrollView
            key={date}
            ref={scroll}
            onLayout={(e) => { view.current.height = e.nativeEvent.layout.height; }}
            onScroll={(e) => { view.current.scrollY = e.nativeEvent.contentOffset.y; }}
            scrollEventThrottle={100}
            showsVerticalScrollIndicator={false}
          >
            <WovenBand />
            <View style={styles.sheet}>
              <View style={styles.header}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t.date(date)}
                  accessibilityHint={t.pickDate}
                  accessibilityActions={[{ name: 'next', label: t.nextDay }, { name: 'previous', label: t.previousDay }]}
                  onAccessibilityAction={(e) => {
                    if (e.nativeEvent.actionName === 'next') step(1);
                    if (e.nativeEvent.actionName === 'previous') step(-1);
                  }}
                  onPress={() => setOpen('date')}
                  style={({ pressed }) => [styles.date, pressed && styles.pressed]}
                >
                  <AppText variant="date" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} style={[styles.dateText, width < 380 && styles.dateSmall]}>
                    {t.date(date)}
                  </AppText>
                  <Icon name="down" size={20} />
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel={t.settings} onPress={() => router.push('/settings')} style={({ pressed }) => [styles.settings, pressed && styles.pressed]}>
                  <Icon name="settings" />
                </Pressable>
              </View>

              <Pressable accessibilityRole="button" accessibilityHint={t.openBills} onPress={() => router.navigate('/lists')} style={({ pressed }) => [styles.payday, pressed && styles.pressed]}>
                <View style={styles.fill}>
                  <AppText variant="bodyBold" numberOfLines={1} adjustsFontSizeToFit>{t.payday(payday.nightsLeft)}</AppText>
                  <AppText numberOfLines={1} adjustsFontSizeToFit>{t.bills(payday)}</AppText>
                </View>
                <Icon name="right" size={20} />
              </Pressable>

              <Heading style={styles.firstHeading}>{t.big3}</Heading>
              <Big3 items={day.big3} tomorrow={nextDay.big3} onToggle={toggleBig3} onMove={moveBig3} />

              <Heading>{t.hours}</Heading>
              <View onLayout={(e) => { view.current.hoursTop = BAND_HEIGHT + e.nativeEvent.layout.y; }}>
                <Hours blocks={day.blocks} onSlotLayout={(i, slot) => { view.current.slots[i] = slot; }} />
              </View>

              <Heading>{t.meals}</Heading>
              <Meals meals={day.meals} suggestions={sampleMealChips} />

              <Heading>{t.drinks}</Heading>
              <DrinkCounter name={t.tubig} count={day.tubig} cells={8} color={colors.dahon} onChange={(n) => addDrink('tubig', n)} />
              <DrinkCounter name={t.kape} count={day.kape} cells={3} color={colors.magenta} onChange={(n) => addDrink('kape', n)} />

              <AppText variant="note" style={styles.note}>{t.sampleNote}</AppText>
            </View>
            <StickerLayer stickers={day.stickers} pageWidth={width} />
          </ScrollView>
        </Animated.View>
      </GestureDetector>

      {date !== today && (
        <Pressable accessibilityRole="button" accessibilityHint={t.nowLabel} onPress={() => goTo(today)} style={({ pressed }) => [styles.floating, styles.now, pressed && styles.pressed]}>
          <Icon name="today" size={22} />
          <AppText variant="control">{t.now}</AppText>
        </Pressable>
      )}
      <Pressable accessibilityRole="button" accessibilityHint={t.stickerTray} onPress={() => setOpen('stickers')} style={({ pressed }) => [styles.floating, styles.stickerButton, pressed && styles.pressed]}>
        <Icon name="sticker" size={22} color={colors.onTalong} />
        <AppText variant="control" style={{ color: colors.onTalong }}>{t.sticker}</AppText>
      </Pressable>

      <StickerTray visible={open === 'stickers'} onClose={close} onPick={pickSticker} />
      <DayPicker visible={open === 'date'} date={date} onClose={close} onPick={goTo} />
    </View>
  );
}

function Heading({ children, style }: { children: string; style?: object }) {
  return <AppText variant="heading" accessibilityRole="header" style={[styles.heading, style]}>{children}</AppText>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.straw },
  fill: { flex: 1 },
  // Room at the end for the floating sticker button, so it never hides the last controls.
  sheet: { paddingHorizontal: spacing.ml, paddingBottom: 96 },
  header: { flexDirection: 'row', alignItems: 'center', paddingTop: spacing.xs },
  date: { flex: 1, minHeight: TAP, flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  dateText: { flexShrink: 1 },
  // Longest date, such as "Miy, Setyembre 30", still fits a 360dp phone.
  dateSmall: { fontSize: 24 },
  settings: { width: TAP, height: TAP, alignItems: 'center', justifyContent: 'center', marginRight: -spacing.ms },
  payday: { minHeight: TAP, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  heading: { marginTop: spacing.lg, marginBottom: spacing.sm },
  firstHeading: { marginTop: spacing.ms },
  note: { marginTop: spacing.lg },
  floating: { position: 'absolute', bottom: spacing.md, minHeight: TAP, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md, borderRadius: TAP / 2, boxShadow: '0 3px 8px rgba(59, 31, 58, 0.35)' },
  stickerButton: { right: spacing.md, backgroundColor: colors.talong },
  now: { left: spacing.md, backgroundColor: colors.straw, borderWidth: 1.5, borderColor: colors.talong },
  pressed: { opacity: 0.7 },
});

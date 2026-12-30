import { useRouter } from 'expo-router';
import { memo, useImperativeHandle, useRef, type Ref } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, View } from 'react-native';
import type Animated from 'react-native-reanimated';
import { useAnimatedRef, useReducedMotion, useSharedValue } from 'react-native-reanimated';

import { AppText } from '@/components/app-text';
import { Icon, type IconName } from '@/components/icon';
import { BAND_HEIGHT, WovenBand } from '@/components/woven';
import { addDays, type PlannerDate } from '@/domain/dates';
import type { Day, Sticker } from '@/domain/day';
import { stickerArt } from '@/features/stickers/art';
import { findLanding, stepAside } from '@/features/stickers/landing';
import { PAGE_ASPECT, StickerLayer } from '@/features/stickers/sticker-layer';
import { t } from '@/i18n';
import { colors, spacing, TAP } from '@/theme';

import { Big3 } from './big3';
import type { DaySlide } from './day-pager';
import { DayScroll } from './day-scroll';
import { DrinkCounter } from './drink-counter';
import { Hours, HOURS } from './hours';
import { Meals } from './meals';
import { dayActions, usePayday, type EditDays } from './use-days';

export type DayPageHandle = { addSticker: (art: string) => void };

type Props = {
  ref?: Ref<DayPageHandle>;
  slide: DaySlide;
  place: number;
  current: boolean;
  date: PlannerDate;
  today: PlannerDate;
  day: Day;
  nextDay: Day;
  width: number;
  selectedSticker: string | null;
  edit: EditDays;
  onGoTo: (date: PlannerDate) => void;
  onPickDate: () => void;
  onSelectSticker: (id: string | null) => void;
  onRemoveSticker: (date: PlannerDate, sticker: Sticker) => void;
};

/** One day's sheet. Memoized, so the days waiting on each side do not re-render with every tap. */
export const DayPage = memo(function DayPage({ ref, slide, place, current, date, today, day, nextDay, width, selectedSticker, edit, onGoTo, onPickDate, onSelectSticker, onRemoveSticker }: Props) {
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const payday = usePayday(date);
  const actions = dayActions(date, edit);

  const scroll = useAnimatedRef<Animated.ScrollView>();
  const scrollPosition = useSharedValue(0);
  const viewHeight = useSharedValue(0);
  const view = useRef({ hoursTop: 0, slots: [] as { top: number; height: number }[] });
  const pageHeight = width * PAGE_ASPECT;

  const addSticker = (art: string) => {
    const { hoursTop, slots } = view.current;
    const scrollY = scrollPosition.get();
    const height = viewHeight.get();
    const slotsOnPage = slots.map(({ top, height: h }, i) => ({
      top: top + hoursTop,
      height: h,
      free: !day.blocks.some((b) => b.hour === HOURS[i]),
    }));
    const others = day.stickers.map((s) => ({ x: s.xRatio * width, y: s.yRatio * pageHeight }));
    const landing = findLanding(slotsOnPage, others.map((o) => o.y), scrollY) ?? scrollY + height / 2;
    const { x, y } = stepAside({ x: (0.76 - (others.length % 3) * 0.04) * width, y: landing }, others, pageHeight);
    if (!actions.addSticker({ art, xRatio: x / width, yRatio: y / pageHeight })) return;
    // Bring it into view, clear of the floating buttons.
    if (y < scrollY + 60 || y > scrollY + height - 130) scroll.current?.scrollTo({ y: Math.max(0, y - height / 2), animated: !reducedMotion });
    AccessibilityInfo.announceForAccessibility(t.stickerAdded(stickerArt[art].name));
  };
  useImperativeHandle(ref, () => ({ addSticker }));

  const selectSticker = (id: string | null) => {
    if (id) actions.bringToFront(id);
    onSelectSticker(id);
  };
  const removeSticker = (sticker: Sticker) => {
    if (actions.removeSticker(sticker.id)) onRemoveSticker(date, sticker);
  };

  return (
    <DayScroll
      scroller={scroll}
      slide={slide}
      place={place}
      current={current}
      date={date}
      today={today}
      scrollY={scrollPosition}
      height={viewHeight}
      scrollEnabled={selectedSticker === null}
      // The sheet is never shorter than the sticker page, so every sticker stays reachable.
      minHeight={pageHeight}
      onGoTo={onGoTo}
    >
      <WovenBand />
      <View style={styles.sheet}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.date(date)}
            accessibilityHint={t.pickDate}
            onPress={onPickDate}
            style={({ pressed }) => [styles.date, pressed && styles.pressed]}
          >
            <AppText variant="date" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>{t.dayName(date)}</AppText>
            <AppText numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>{t.fullDate(date)}</AppText>
          </Pressable>
          <HeaderButton icon="up" label={t.previousDay} disabled={selectedSticker !== null} onPress={() => onGoTo(addDays(date, -1))} />
          <HeaderButton icon="down" label={t.nextDay} disabled={selectedSticker !== null} onPress={() => onGoTo(addDays(date, 1))} />
          <HeaderButton icon="settings" label={t.settings} onPress={() => router.push('/settings')} />
        </View>

        <Pressable accessibilityRole="button" accessibilityHint={payday ? t.openBills : undefined} onPress={() => router.navigate(payday ? { pathname: '/lists', params: { list: 'bayarin' } } : '/settings')} style={({ pressed }) => [styles.payday, pressed && styles.pressed]}>
          <View style={styles.fill}>
            <AppText variant="bodyBold" numberOfLines={1} adjustsFontSizeToFit>{payday ? t.payday(payday.nightsLeft) : t.setPayday}</AppText>
            {payday && <AppText numberOfLines={1} adjustsFontSizeToFit>{t.bills(payday.bills)}</AppText>}
          </View>
          <Icon name="right" size={20} />
        </Pressable>

        <Heading style={styles.firstHeading}>{t.big3}</Heading>
        <Big3
          items={day.big3}
          tomorrow={nextDay.big3}
          onToggle={actions.toggleBig3}
          onMove={actions.moveBig3}
          onSave={actions.saveBig3}
          onRemove={actions.removeBig3}
        />

        <Heading>{t.hours}</Heading>
        <View onLayout={(e) => { view.current.hoursTop = BAND_HEIGHT + e.nativeEvent.layout.y; }}>
          <Hours blocks={day.blocks} onSave={actions.saveBlock} onSlotLayout={(i, slot) => { view.current.slots[i] = slot; }} />
        </View>

        <Heading>{t.meals}</Heading>
        <Meals meals={day.meals} onSave={actions.saveMeal} />

        <Heading>{t.drinks}</Heading>
        <DrinkCounter name={t.tubig} count={day.tubig} cells={8} color={colors.dahon} onChange={(n) => actions.addDrink('tubig', n)} />
        <DrinkCounter name={t.kape} count={day.kape} cells={3} color={colors.magenta} onChange={(n) => actions.addDrink('kape', n)} />
      </View>
      <StickerLayer
        stickers={day.stickers}
        selectedId={selectedSticker}
        pageWidth={width}
        onSelect={selectSticker}
        onPlace={actions.placeSticker}
        onRemove={removeSticker}
      />
    </DayScroll>
  );
});

function HeaderButton({ icon, label, disabled, onPress }: { icon: IconName; label: string; disabled?: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]}>
      <Icon name={icon} />
    </Pressable>
  );
}

function Heading({ children, style }: { children: string; style?: object }) {
  return <AppText variant="heading" accessibilityRole="header" style={[styles.heading, style]}>{children}</AppText>;
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  // Room at the end for the floating sticker button, so it never hides the last controls.
  sheet: { paddingHorizontal: spacing.ml, paddingBottom: 96 },
  header: { flexDirection: 'row', alignItems: 'center', paddingTop: spacing.xs, marginRight: -spacing.ms },
  date: { flex: 1, minHeight: TAP, justifyContent: 'center' },
  headerButton: { width: TAP, height: TAP, alignItems: 'center', justifyContent: 'center' },
  payday: { minHeight: TAP, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  heading: { marginTop: spacing.lg, marginBottom: spacing.sm },
  firstHeading: { marginTop: spacing.ms },
  pressed: { opacity: 0.7 },
});

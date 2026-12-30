import { useRouter } from 'expo-router';
import { memo, useImperativeHandle, useRef, type ComponentRef, type Ref } from 'react';
import { AccessibilityInfo, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { AppText } from '@/components/app-text';
import { Icon } from '@/components/icon';
import { BAND_HEIGHT, WovenBand } from '@/components/woven';
import { addDays, type PlannerDate } from '@/domain/dates';
import type { Day, Sticker } from '@/domain/day';
import { stickerArt } from '@/features/stickers/art';
import { findLanding, stepAside } from '@/features/stickers/landing';
import { PAGE_ASPECT, StickerLayer } from '@/features/stickers/sticker-layer';
import { t } from '@/i18n';
import { sampleMealChips } from '@/mocks/sample-days';
import { colors, spacing, TAP } from '@/theme';

import { Big3 } from './big3';
import { DrinkCounter } from './drink-counter';
import { Hours, HOURS } from './hours';
import { Meals } from './meals';
import { dayActions, usePayday, type EditDays } from './use-days';

export type DayPageHandle = { addSticker: (art: string) => void };

type Props = {
  ref?: Ref<DayPageHandle>;
  date: PlannerDate;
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

/** One day's sheet. Memoized, so the pages waiting on each side do not re-render with every tap. */
export const DayPage = memo(function DayPage({ ref, date, day, nextDay, width, selectedSticker, edit, onGoTo, onPickDate, onSelectSticker, onRemoveSticker }: Props) {
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const payday = usePayday(date);
  const actions = dayActions(date, edit);

  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const view = useRef({ scrollY: 0, height: 0, hoursTop: 0, slots: [] as { top: number; height: number }[] });
  const pageHeight = width * PAGE_ASPECT;

  const addSticker = (art: string) => {
    const { scrollY, height, hoursTop, slots } = view.current;
    const slotsOnPage = slots.map(({ top, height: h }, i) => ({
      top: top + hoursTop,
      height: h,
      free: !day.blocks.some((b) => b.hour === HOURS[i]),
    }));
    const others = day.stickers.map((s) => ({ x: s.xRatio * width, y: s.yRatio * pageHeight }));
    const landing = findLanding(slotsOnPage, others.map((o) => o.y), scrollY) ?? scrollY + height / 2;
    const { x, y } = stepAside({ x: (0.76 - (others.length % 3) * 0.04) * width, y: landing }, others, pageHeight);
    actions.addSticker({ art, xRatio: x / width, yRatio: y / pageHeight });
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
    actions.removeSticker(sticker.id);
    onRemoveSticker(date, sticker);
  };

  return (
    <ScrollView
      ref={scroll}
      scrollEnabled={selectedSticker === null}
      onLayout={(e) => { view.current.height = e.nativeEvent.layout.height; }}
      onScroll={(e) => { view.current.scrollY = e.nativeEvent.contentOffset.y; }}
      scrollEventThrottle={100}
      showsVerticalScrollIndicator={false}
      // The sheet is never shorter than the sticker page, so every sticker stays reachable.
      contentContainerStyle={{ minHeight: pageHeight }}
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
              if (e.nativeEvent.actionName === 'next') onGoTo(addDays(date, 1));
              if (e.nativeEvent.actionName === 'previous') onGoTo(addDays(date, -1));
            }}
            onPress={onPickDate}
            style={({ pressed }) => [styles.date, pressed && styles.pressed]}
          >
            <View style={styles.dateText}>
              <AppText variant="date" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>{t.dayName(date)}</AppText>
              <AppText numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>{t.fullDate(date)}</AppText>
            </View>
            <Icon name="down" size={20} />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={t.settings} onPress={() => router.push('/settings')} style={({ pressed }) => [styles.settings, pressed && styles.pressed]}>
            <Icon name="settings" />
          </Pressable>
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
        <Meals meals={day.meals} suggestions={sampleMealChips} onSave={actions.saveMeal} />

        <Heading>{t.drinks}</Heading>
        <DrinkCounter name={t.tubig} count={day.tubig} cells={8} color={colors.dahon} onChange={(n) => actions.addDrink('tubig', n)} />
        <DrinkCounter name={t.kape} count={day.kape} cells={3} color={colors.magenta} onChange={(n) => actions.addDrink('kape', n)} />

        <AppText variant="note" style={styles.note}>{t.sampleNote}</AppText>
      </View>
      <StickerLayer
        stickers={day.stickers}
        selectedId={selectedSticker}
        pageWidth={width}
        onSelect={selectSticker}
        onPlace={actions.placeSticker}
        onRemove={removeSticker}
      />
    </ScrollView>
  );
});

function Heading({ children, style }: { children: string; style?: object }) {
  return <AppText variant="heading" accessibilityRole="header" style={[styles.heading, style]}>{children}</AppText>;
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  // Room at the end for the floating sticker button, so it never hides the last controls.
  sheet: { paddingHorizontal: spacing.ml, paddingBottom: 96 },
  header: { flexDirection: 'row', alignItems: 'center', paddingTop: spacing.xs },
  date: { flex: 1, minHeight: TAP, flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  dateText: { flexShrink: 1 },
  settings: { width: TAP, height: TAP, alignItems: 'center', justifyContent: 'center', marginRight: -spacing.ms },
  payday: { minHeight: TAP, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  heading: { marginTop: spacing.lg, marginBottom: spacing.sm },
  firstHeading: { marginTop: spacing.ms },
  note: { marginTop: spacing.lg },
  pressed: { opacity: 0.7 },
});

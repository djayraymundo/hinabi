import { memo } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { DayItems, dayLabels } from '@/components/day-items';
import { billsDueOn } from '@/domain/bills';
import type { PlannerDate } from '@/domain/dates';
import type { Day } from '@/domain/day';
import { paydayMark } from '@/domain/payday';
import { weekItems } from '@/domain/week';
import { useBills } from '@/features/bills/use-bills';
import { useProfile } from '@/features/settings/use-profile';
import { t } from '@/i18n';
import { colors, spacing, TAP } from '@/theme';

import { INSET, linesIn } from './layout';

type Props = {
  date: PlannerDate;
  day: Day;
  today: PlannerDate;
  /** The box size in the spread. Left out in the one-column list, which shows everything. */
  width?: number;
  height?: number;
  onOpen: (date: PlannerDate) => void;
};

/** One day in the week, to read only. Memoized, so a change redraws only its own day. */
export const WeekDay = memo(function WeekDay({ date, day, today, width, height, onOpen }: Props) {
  const { fontScale } = useWindowDimensions();
  const { profile } = useProfile();
  const { bills, payments } = useBills();
  const mark = paydayMark(date, profile.payday, profile.movePayday);
  const isToday = date === today;
  const labels = dayLabels(date, profile);

  const items = weekItems(day, billsDueOn(bills, payments, date));
  const inBox = height !== undefined;
  const shown = inBox ? items.slice(0, Math.max(0, linesIn(height, fontScale) - 2 - labels.length)) : items;
  const more = items.length - shown.length;
  // In a box every entry keeps to one line. The list lets text wrap.
  const lines = inBox ? 1 : undefined;

  // Read out in full, including anything that did not fit.
  const spoken = items.map((entry) => {
    if (entry.kind === 'big3') return t.big3Spoken(entry.item);
    if (entry.kind === 'block') return `${t.hour(entry.block.hour)}, ${entry.block.text}`;
    return t.weekBill(entry.bill, date < today);
  });

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[isToday && t.now, t.date(date), ...labels.map((l) => l.text), ...spoken].filter(Boolean).join('. ')}
      accessibilityHint={t.openDay}
      onPress={() => onOpen(date)}
      style={({ pressed }) => [styles.box, inBox ? { width, height } : styles.tap, mark === 'peligro' && styles.peligro, isToday && styles.today, pressed && styles.pressed]}
    >
      <View style={styles.pair}>
        <AppText variant="bodyBold" numberOfLines={lines} style={[styles.line, styles.shrink]}>{t.dayName(date)}</AppText>
        {isToday && <AppText variant="bodyBold" numberOfLines={lines} style={[styles.text, styles.now]}>{t.now}</AppText>}
      </View>
      <View style={styles.pair}>
        <AppText numberOfLines={lines} style={[styles.text, styles.shrink]}>{t.monthDay(date)}</AppText>
        {more > 0 && <AppText variant="bodyBold" numberOfLines={lines} style={styles.text}>{t.moreItems(more)}</AppText>}
      </View>
      {labels.map(({ text, color }) => <AppText key={text} variant="bodyBold" numberOfLines={lines} style={[styles.text, { color }]}>{text}</AppText>)}

      <DayItems items={shown} past={date < today} lines={lines} />
    </Pressable>
  );
});

const styles = StyleSheet.create({
  shrink: { flexShrink: 1 },
  // Border and padding always add up to INSET.
  box: { borderWidth: 1, borderColor: colors.line, padding: INSET - 1, overflow: 'hidden' },
  today: { borderWidth: 2, borderColor: colors.talong, padding: INSET - 2 },
  peligro: { backgroundColor: colors.fiberLight },
  tap: { minHeight: TAP },
  pair: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.xs },
  line: { lineHeight: 20 },
  text: { fontSize: 15, lineHeight: 20 },
  now: { backgroundColor: colors.talong, color: colors.onTalong, paddingHorizontal: spacing.xs },
  pressed: { opacity: 0.7 },
});

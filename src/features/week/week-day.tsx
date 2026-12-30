import { memo } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { CheckBox } from '@/components/check-box';
import { billsDueOn } from '@/domain/bills';
import type { PlannerDate } from '@/domain/dates';
import type { Day } from '@/domain/day';
import { HOLIDAYS } from '@/domain/holidays';
import { paydayMark } from '@/domain/payday';
import { weekItems } from '@/domain/week';
import { useBills } from '@/features/bills/use-bills';
import { useProfile } from '@/features/settings/use-profile';
import { dayActions, type EditDays } from '@/features/today/use-days';
import { t } from '@/i18n';
import { colors, spacing, TAP } from '@/theme';

import { big3Height, fitCount, INSET, lineHeight } from './layout';

type Props = {
  date: PlannerDate;
  day: Day;
  today: PlannerDate;
  /** The box size in the spread. Left out in the one-column list, which shows everything. */
  width?: number;
  height?: number;
  edit: EditDays;
  onOpen: (date: PlannerDate) => void;
};

/** One day in the week. Memoized, so a tick redraws only its own day. */
export const WeekDay = memo(function WeekDay({ date, day, today, width, height, edit, onOpen }: Props) {
  const { fontScale } = useWindowDimensions();
  const { profile } = useProfile();
  const { bills, payments } = useBills();
  const mark = paydayMark(date, profile.payday, profile.movePayday);
  const isToday = date === today;
  const labels = [
    ...(mark ? [{ text: t.paydayMark[mark], color: mark === 'sahod' ? colors.dahon : colors.talong }] : []),
    ...HOLIDAYS.filter((h) => h.date === date).map((h) => ({ text: t.holiday(h), color: colors.magenta })),
  ];

  const items = weekItems(day, billsDueOn(bills, payments, date));
  const line = lineHeight(fontScale);
  const row = big3Height(fontScale);
  const inBox = height !== undefined;
  const count = inBox
    ? fitCount(items.map((i) => (i.kind === 'big3' ? row : line)), height - 2 * INSET - (2 + labels.length) * line)
    : items.length;
  const more = items.length - count;
  // In a box every entry keeps to its own lines. The list lets text wrap.
  const oneLine = inBox ? 1 : undefined;
  const open = () => onOpen(date);

  return (
    // The whole box is tappable. Screen readers use the date button instead, so they can still reach each entry.
    <Pressable accessible={false} onPress={open} style={({ pressed }) => [styles.box, { width, height }, mark === 'peligro' && styles.peligro, isToday && styles.today, pressed && styles.pressed]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={[isToday && t.now, t.date(date), ...labels.map((l) => l.text), more > 0 && t.moreItems(more)].filter(Boolean).join(', ')}
        accessibilityHint={t.openDay}
        onPress={open}
        style={!inBox && styles.tap}
      >
        <View style={styles.pair}>
          <AppText variant="bodyBold" numberOfLines={oneLine} style={[styles.line, styles.shrink]}>{t.dayName(date)}</AppText>
          {isToday && <AppText variant="bodyBold" numberOfLines={oneLine} style={[styles.text, styles.now]}>{t.now}</AppText>}
        </View>
        <View style={styles.pair}>
          <AppText numberOfLines={oneLine} style={[styles.text, styles.shrink]}>{t.monthDay(date)}</AppText>
          {more > 0 && <AppText variant="bodyBold" numberOfLines={oneLine} style={styles.text}>{t.moreItems(more)}</AppText>}
        </View>
        {labels.map(({ text, color }) => <AppText key={text} variant="bodyBold" numberOfLines={oneLine} style={[styles.text, { color }]}>{text}</AppText>)}
      </Pressable>

      {items.slice(0, count).map((entry) => {
        if (entry.kind === 'big3') {
          const { id, text, done } = entry.item;
          return (
            <View key={id} style={[styles.big3, inBox ? { height: row } : { minHeight: row }]}>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: done }}
                accessibilityLabel={text}
                onPress={() => dayActions(date, edit).toggleBig3(id)}
                style={({ pressed }) => [styles.check, pressed && styles.pressed]}
              >
                <CheckBox checked={done} />
              </Pressable>
              {/* Already read out by the checkbox. */}
              <AppText variant="entry" numberOfLines={inBox ? 2 : undefined} accessibilityElementsHidden importantForAccessibility="no" style={[styles.text, styles.fill]}>{text}</AppText>
            </View>
          );
        }
        if (entry.kind === 'block') {
          const { hour, text } = entry.block;
          return (
            <AppText key={hour} variant="entry" numberOfLines={oneLine} style={styles.text}>
              <AppText variant="control" style={styles.text}>{t.hour(hour)}</AppText> {text}
            </AppText>
          );
        }
        return <AppText key={entry.bill.billId} variant="bodyBold" numberOfLines={oneLine} style={styles.text}>{t.weekBill(entry.bill, date < today)}</AppText>;
      })}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  fill: { flex: 1 },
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
  // Pulled to the box edge, so the 48dp tap area leaves more room for the text.
  big3: { flexDirection: 'row', alignItems: 'center', marginLeft: -INSET + 2 },
  check: { width: TAP, height: TAP, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.7 },
});

import { StyleSheet, View } from 'react-native';

import type { PlannerDate } from '@/domain/dates';
import { HOLIDAYS } from '@/domain/holidays';
import { paydayMark } from '@/domain/payday';
import type { Profile } from '@/domain/profile';
import type { WeekItem } from '@/domain/week';
import { t } from '@/i18n';
import { colors, spacing } from '@/theme';

import { AppText } from './app-text';
import { Icon } from './icon';

/** Sahod or Petsa de Peligro, then holidays. */
export function dayLabels(date: PlannerDate, { payday, movePayday }: Pick<Profile, 'payday' | 'movePayday'>) {
  const mark = paydayMark(date, payday, movePayday);
  return [
    ...(mark ? [{ text: t.paydayMark[mark], color: mark === 'sahod' ? colors.dahon : colors.talong }] : []),
    ...HOLIDAYS.filter((h) => h.date === date).map((h) => ({ text: t.holiday(h), color: colors.magenta })),
  ];
}

/** Big 3, time blocks, and bills to read only. `lines` cuts each one short. */
export function DayItems({ items, past, lines }: { items: WeekItem[]; past: boolean; lines?: number }) {
  return items.map((entry) => {
    if (entry.kind === 'big3') {
      const { id, text, done } = entry.item;
      return (
        <View key={id} style={styles.big3}>
          <View style={styles.mark}>{done ? <Icon name="check" size={16} strokeWidth={3} /> : <View style={styles.notDone} />}</View>
          <AppText variant="entry" accessibilityLabel={t.big3Spoken(entry.item)} numberOfLines={lines} style={[styles.text, styles.fill]}>{text}</AppText>
        </View>
      );
    }
    if (entry.kind === 'block') {
      const { hour, text } = entry.block;
      return (
        <AppText key={hour} variant="entry" numberOfLines={lines} style={styles.text}>
          <AppText variant="control" style={styles.text}>{t.hour(hour)}</AppText> {text}
        </AppText>
      );
    }
    return <AppText key={entry.bill.billId} variant="bodyBold" numberOfLines={lines} style={styles.text}>{t.weekBill(entry.bill, past)}</AppText>;
  });
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  text: { fontSize: 15, lineHeight: 20 },
  big3: { flexDirection: 'row', gap: spacing.xs },
  mark: { width: 16, height: 20, alignItems: 'center', justifyContent: 'center' },
  // Round and small, so it does not look like a checkbox to tap.
  notDone: { width: 9, height: 9, borderRadius: 5, borderWidth: 1.5, borderColor: colors.talong },
});

import { memo } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { CheckBox } from '@/components/check-box';
import { billsDueOn } from '@/domain/bills';
import type { PlannerDate } from '@/domain/dates';
import type { Day } from '@/domain/day';
import { HOLIDAYS } from '@/domain/holidays';
import { paydayMark } from '@/domain/payday';
import { firstBlocks } from '@/domain/week';
import { useBills } from '@/features/bills/use-bills';
import { useProfile } from '@/features/settings/use-profile';
import { dayActions, type EditDays } from '@/features/today/use-days';
import { t } from '@/i18n';
import { colors, spacing, TAP } from '@/theme';

type Props = { date: PlannerDate; day: Day; today: PlannerDate; edit: EditDays; onOpen: (date: PlannerDate) => void };

/** One day in the week. Memoized, so a tick redraws only its own day. */
export const WeekDay = memo(function WeekDay({ date, day, today, edit, onOpen }: Props) {
  const { fontScale } = useWindowDimensions();
  const { profile } = useProfile();
  const { bills, payments } = useBills();
  const mark = paydayMark(date, profile.payday, profile.movePayday);
  const isToday = date === today;
  const { shown, more } = firstBlocks(day.blocks);
  const due = billsDueOn(bills, payments, date);
  const hasEntries = day.big3.length > 0 || shown.length > 0 || due.length > 0;

  const tags = [
    ...(mark ? [{ text: t.paydayMark[mark], color: mark === 'sahod' ? colors.dahon : colors.dilaw }] : []),
    ...HOLIDAYS.filter((h) => h.date === date).map((h) => ({ text: t.holiday(h), color: colors.magenta })),
  ];
  const open = () => onOpen(date);

  return (
    // The whole day is tappable. Screen readers use the date button instead, so they can still reach each entry.
    <Pressable accessible={false} onPress={open} style={({ pressed }) => [styles.day, mark === 'peligro' && styles.peligro, isToday && styles.today, pressed && styles.pressed]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={[isToday && t.now, t.date(date), ...tags.map((tag) => tag.text)].filter(Boolean).join(', ')}
        accessibilityHint={t.openDay}
        onPress={open}
        style={styles.header}
      >
        <AppText variant="heading">{t.dayName(date)}</AppText>
        <AppText>{t.monthDay(date)}</AppText>
        {isToday && <AppText variant="bodyBold" style={[styles.tag, styles.now]}>{t.now}</AppText>}
        {tags.map(({ text, color }) => <AppText key={text} variant="control" style={[styles.tag, { borderColor: color }]}>{text}</AppText>)}
      </Pressable>

      {hasEntries && (
        <View style={styles.entries}>
          {day.big3.map((item) => (
            <View key={item.id} style={styles.item}>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: item.done }}
                accessibilityLabel={item.text}
                onPress={() => dayActions(date, edit).toggleBig3(item.id)}
                style={({ pressed }) => [styles.check, pressed && styles.pressed]}
              >
                <CheckBox checked={item.done} />
              </Pressable>
              {/* Already read out by the checkbox. */}
              <AppText variant="entry" numberOfLines={2} accessibilityElementsHidden importantForAccessibility="no" style={styles.fill}>{item.text}</AppText>
            </View>
          ))}
          {shown.map(({ hour, text }) => (
            <View key={hour} accessible style={styles.line}>
              <AppText variant="control" style={{ width: 56 * fontScale }}>{t.hour(hour)}</AppText>
              <AppText variant="entry" numberOfLines={1} style={styles.fill}>{text}</AppText>
            </View>
          ))}
          {more > 0 && <AppText variant="control">{t.moreBlocks(more)}</AppText>}
          {due.map((bill) => <AppText key={bill.billId} variant="bodyBold">{t.weekBill(bill, date < today)}</AppText>)}
        </View>
      )}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  fill: { flex: 1 },
  day: { paddingLeft: spacing.md, paddingRight: spacing.ml, borderLeftWidth: 4, borderLeftColor: 'transparent', borderBottomWidth: 1, borderBottomColor: colors.line },
  peligro: { backgroundColor: colors.fiberLight },
  today: { borderLeftColor: colors.talong },
  header: { minHeight: TAP, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: spacing.sm, rowGap: spacing.xs, paddingVertical: spacing.xs },
  tag: { borderWidth: 1.5, borderRadius: 4, paddingHorizontal: spacing.sm },
  now: { borderColor: colors.talong, backgroundColor: colors.talong, color: colors.onTalong },
  entries: { gap: spacing.xs, paddingBottom: spacing.ms },
  item: { minHeight: TAP, flexDirection: 'row', alignItems: 'center' },
  // The box lines up with the text below it, while the tap area stays full size.
  check: { width: TAP, height: TAP, marginLeft: -spacing.ms, alignItems: 'center', justifyContent: 'center' },
  line: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm },
  pressed: { opacity: 0.7 },
});

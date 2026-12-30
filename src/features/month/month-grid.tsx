import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { dayLabels } from '@/components/day-items';
import { billsDueOn, billsMark, type Period } from '@/domain/bills';
import { toLocalDate, type PlannerDate } from '@/domain/dates';
import { HOLIDAYS } from '@/domain/holidays';
import { monthGrid } from '@/domain/month';
import { paydayMark } from '@/domain/payday';
import { useBills } from '@/features/bills/use-bills';
import { useProfile } from '@/features/settings/use-profile';
import { t } from '@/i18n';
import { colors, spacing } from '@/theme';

import { Mark, MARKS, peligroBox } from './marks';

export const GAP = 2;
/** Numbers stop growing here, so they always fit their box. The sheet follows the full text size. */
export const MAX_SCALE = 1.6;

type Props = {
  period: Period;
  today: PlannerDate;
  selected: PlannerDate | null;
  /** Dates with a Big 3 item or a time block. */
  planned: ReadonlySet<PlannerDate>;
  onPick: (date: PlannerDate) => void;
};

/** One month that fills its page. Memoized, so opening a day redraws only the month it is in. */
export const MonthGrid = memo(function MonthGrid({ period, today, selected, planned, onPick }: Props) {
  const { profile } = useProfile();
  const { bills, payments } = useBills();

  const box = (date: PlannerDate) => {
    const payday = paydayMark(date, profile);
    const due = billsMark(billsDueOn(bills, payments, date));
    const has = {
      plan: planned.has(date),
      unpaid: due === 'unpaid',
      paid: due === 'paid',
      sahod: payday === 'sahod',
      holiday: HOLIDAYS.some((h) => h.date === date),
    };
    const isToday = date === today;
    const spoken = [isToday && t.now, t.date(date), has.plan && t.mark.plan, due && t.mark[due], ...dayLabels(date, profile).map((l) => l.text)];
    return (
      <Pressable
        key={date}
        accessibilityRole="button"
        accessibilityLabel={spoken.filter(Boolean).join('. ')}
        accessibilityHint={t.showDay}
        accessibilityState={{ selected: date === selected }}
        onPress={() => onPick(date)}
        style={({ pressed }) => [styles.box, styles.day, payday === 'peligro' && peligroBox, date === selected && styles.selected, pressed && styles.pressed]}
      >
        <AppText variant="bodyBold" maxFontSizeMultiplier={MAX_SCALE} style={[styles.number, isToday && styles.today]}>{toLocalDate(date).getDate()}</AppText>
        <View style={styles.marks}>{MARKS.filter((kind) => has[kind]).map((kind) => <Mark key={kind} kind={kind} />)}</View>
      </Pressable>
    );
  };

  return (
    <View style={styles.grid}>
      {monthGrid(period).map((week, i) => (
        <View key={i} style={styles.week}>
          {week.map((date, j) => (date ? box(date) : <View key={j} style={styles.box} />))}
        </View>
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  grid: { flex: 1, gap: GAP, paddingHorizontal: spacing.xs },
  week: { flex: 1, flexDirection: 'row', gap: GAP },
  box: { flex: 1 },
  day: { alignItems: 'center', justifyContent: 'center', gap: spacing.xs, borderWidth: 1, borderColor: colors.line },
  selected: { borderWidth: 2, borderStyle: 'solid', borderColor: colors.magenta },
  number: { minWidth: 28, textAlign: 'center' },
  today: { backgroundColor: colors.talong, color: colors.onTalong },
  marks: { height: 9, flexDirection: 'row', alignItems: 'center', gap: 3 },
  pressed: { opacity: 0.7 },
});

import { StyleSheet, View, type ViewStyle } from 'react-native';

import { AppText } from '@/components/app-text';
import { unpaidDueOn } from '@/domain/bills';
import type { PlannerDate } from '@/domain/dates';
import { MEALS } from '@/domain/day';
import { weekItems } from '@/domain/week';
import { useBills } from '@/features/bills/use-bills';
import { useDays } from '@/features/today/use-days';
import { t } from '@/i18n';
import { colors } from '@/theme';

import { INSET } from './layout';

/** The 8th box: what is still open this week. */
export function WeekSummary({ dates, style }: { dates: PlannerDate[]; style?: ViewStyle }) {
  const { dayOf } = useDays();
  const { bills, payments } = useBills();
  const days = dates.map(dayOf);
  const due = unpaidDueOn(bills, payments, dates);
  const big3Left = days.flatMap((day) => day.big3).filter((item) => !item.done).length;
  const empty = due.billCount === 0 && days.every((day) => weekItems(day, []).length === 0 && MEALS.every((meal) => !day.meals[meal]));

  return (
    <View accessible style={[styles.box, style]}>
      <AppText variant="bodyBold" style={styles.line}>{t.weekSummary}</AppText>
      {empty ? (
        <AppText style={styles.text}>{t.weekEmpty}</AppText>
      ) : (
        <>
          <AppText style={styles.text}>{t.weekBills(due)}</AppText>
          {due.withoutAmount > 0 && <AppText style={styles.text}>{t.weekWithoutAmount(due.withoutAmount)}</AppText>}
          <AppText style={styles.text}>{t.weekBig3(big3Left)}</AppText>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderWidth: 1, borderColor: colors.line, borderStyle: 'dashed', padding: INSET - 1, overflow: 'hidden' },
  line: { lineHeight: 20 },
  text: { fontSize: 15, lineHeight: 20 },
});

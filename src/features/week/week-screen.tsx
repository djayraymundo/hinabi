import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { AccessibilityInfo, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HEADER, PeriodHeader } from '@/components/period-header';
import { SwipePager } from '@/components/swipe-pager';
import { StrawPaper } from '@/components/woven';
import { addDays, daysBetween, type PlannerDate } from '@/domain/dates';
import { WEEK_STARTS_ON, weekDates, weekStart } from '@/domain/week';
import { useDays } from '@/features/today/use-days';
import { t } from '@/i18n';
import { colors } from '@/theme';

import { fitsGrid, GAP, gridBox } from './layout';
import { WeekDay } from './week-day';
import { WeekSummary } from './week-summary';

export function WeekScreen() {
  const insets = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const router = useRouter();
  const { today, dayOf, openDay } = useDays();

  const thisWeek = weekStart(today, WEEK_STARTS_ON);
  // Page positions stay tied to the week the screen opened, even if a new week starts.
  const [openedOn] = useState(thisWeek);
  // null follows this week.
  const [picked, setPicked] = useState<PlannerDate | null>(null);
  const openWeek = picked ?? thisWeek;

  const goTo = (next: PlannerDate) => {
    setPicked(next === thisWeek ? null : next);
    AccessibilityInfo.announceForAccessibility(t.weekRangeSpoken(next));
  };
  const step = (weeks: number) => goTo(addDays(openWeek, weeks * 7));

  const open = useCallback(
    (date: PlannerDate) => {
      openDay(date);
      router.navigate('/');
    },
    [openDay, router],
  );

  // Measured with the header included, so a taller header can never flip the layout back and forth.
  const [space, setSpace] = useState<number | null>(null);
  const pageHeight = (space ?? 0) - HEADER;
  const box = gridBox(width, pageHeight);
  const grid = fitsGrid(box, fontScale);

  const boxes = (start: PlannerDate, size?: typeof box) => {
    const dates = weekDates(start);
    return (
      <>
        {dates.map((date) => <WeekDay key={date} date={date} day={dayOf(date)} today={today} width={size?.width} height={size?.height} onOpen={open} />)}
        <WeekSummary dates={dates} style={size} />
      </>
    );
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <StrawPaper />
      <View style={styles.fill} onLayout={(e) => setSpace(e.nativeEvent.layout.height)}>
        {space !== null && (
          <>
            <PeriodHeader
              title={t.weekRange(openWeek)}
              spokenTitle={t.weekRangeSpoken(openWeek)}
              oneRow={grid}
              previousLabel={t.previousWeek}
              nextLabel={t.nextWeek}
              nowHint={t.thisWeek}
              onStep={step}
              onNow={openWeek === thisWeek ? undefined : () => goTo(thisWeek)}
            />
            {grid ? (
              <SwipePager index={daysBetween(openedOn, openWeek) / 7} height={pageHeight} onTurn={step}>
                {(offset) => <View style={styles.grid}>{boxes(addDays(openWeek, offset * 7), box)}</View>}
              </SwipePager>
            ) : (
              // The key starts each week at the top.
              <ScrollView key={openWeek} contentContainerStyle={styles.list}>{boxes(openWeek)}</ScrollView>
            )}
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.straw },
  fill: { flex: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP, padding: GAP },
  list: { gap: GAP, padding: GAP },
});

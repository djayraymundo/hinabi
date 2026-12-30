import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { AccessibilityInfo, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { PeriodHeader } from '@/components/period-header';
import { SwipePager } from '@/components/swipe-pager';
import { StrawPaper } from '@/components/woven';
import { periodOf, type Period } from '@/domain/bills';
import type { PlannerDate } from '@/domain/dates';
import { addMonths, MONTH_STARTS_ON, monthGrid, monthsBetween } from '@/domain/month';
import { weekDates, weekStart } from '@/domain/week';
import { useDays } from '@/features/today/use-days';
import { t } from '@/i18n';
import { colors, spacing } from '@/theme';

import { DaySheet } from './day-sheet';
import { Legend } from './marks';
import { GAP, MAX_SCALE, MonthGrid } from './month-grid';

export function MonthScreen() {
  const insets = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();
  const router = useRouter();
  const { today, plannedIn, openDay } = useDays();

  const thisMonth = periodOf(today);
  // Page positions stay tied to the month the screen opened, even if a new month starts.
  const [openedOn] = useState(thisMonth);
  // null follows this month.
  const [picked, setPicked] = useState<Period | null>(null);
  const month = picked ?? thisMonth;

  const [tapped, setTapped] = useState<PlannerDate | null>(null);
  const selected = tapped && periodOf(tapped) === month ? tapped : null;
  const close = useCallback(() => setTapped(null), []);
  const toggle = useCallback((date: PlannerDate) => setTapped((now) => (now === date ? null : date)), []);
  // An open sheet pauses tab swipes, so it must not stay open behind another tab.
  useFocusEffect(useCallback(() => close, [close]));

  const goTo = (next: Period) => {
    close();
    setPicked(next === thisMonth ? null : next);
    AccessibilityInfo.announceForAccessibility(t.monthName(next));
  };
  const step = (months: number) => goTo(addMonths(month, months));

  const [space, setSpace] = useState(0);
  const [area, setArea] = useState({ y: 0, height: 0 });
  const [sheetHeight, setSheetHeight] = useState(0);
  const weeks = monthGrid(month);
  const rowHeight = area.height / weeks.length;
  const rowBottom = area.y + (weeks.findIndex((week) => week.includes(selected)) + 1) * rowHeight;
  // Lifts the month just enough to keep the open date above its sheet.
  const lift = selected ? Math.max(0, rowBottom - (space - sheetHeight)) : 0;
  const lifted = useAnimatedStyle(() => ({ transform: [{ translateY: withTiming(-lift) }] }));

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <StrawPaper />
      <View style={styles.fill} onLayout={(e) => setSpace(e.nativeEvent.layout.height)}>
        {/* While the sheet is open, a tap on anything here that is not a button closes it. */}
        <View style={styles.fill} onStartShouldSetResponder={() => selected !== null} onResponderRelease={close}>
          <PeriodHeader
            title={t.monthName(month)}
            oneRow={fontScale <= 1.3}
            previousLabel={t.previousMonth}
            nextLabel={t.nextMonth}
            nowHint={t.thisMonth}
            onStep={step}
            onNow={month === thisMonth ? undefined : () => goTo(thisMonth)}
          />
          <View style={styles.names}>
            {weekDates(weekStart(today, MONTH_STARTS_ON)).map((date) => (
              <AppText key={t.dayName(date)} variant="bodyBold" maxFontSizeMultiplier={MAX_SCALE} accessibilityLabel={t.dayName(date)} style={styles.name}>{t.columnLetter(date)}</AppText>
            ))}
          </View>
          <View style={styles.clip} onLayout={(e) => setArea({ y: e.nativeEvent.layout.y, height: e.nativeEvent.layout.height })}>
            {area.height > 0 && (
              <Animated.View style={[{ height: area.height }, lifted]}>
                <SwipePager index={monthsBetween(openedOn, month)} height={area.height} enabled={selected === null} onTurn={step}>
                  {(offset) => {
                    const period = addMonths(month, offset);
                    return <MonthGrid period={period} today={today} selected={offset === 0 ? selected : null} planned={plannedIn(period)} onPick={toggle} />;
                  }}
                </SwipePager>
              </Animated.View>
            )}
          </View>
          <Legend />
        </View>
        {selected && (
          <DaySheet
            date={selected}
            maxHeight={space - area.y - rowHeight}
            onHeight={setSheetHeight}
            onOpenDay={(date) => {
              openDay(date);
              router.navigate('/');
            }}
            onClose={close}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.straw },
  fill: { flex: 1 },
  names: { flexDirection: 'row', gap: GAP, paddingHorizontal: spacing.xs },
  name: { flex: 1, textAlign: 'center' },
  clip: { flex: 1, overflow: 'hidden' },
});

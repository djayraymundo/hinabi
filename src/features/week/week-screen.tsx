import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { AccessibilityInfo, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Icon, type IconName } from '@/components/icon';
import { SwipePager } from '@/components/swipe-pager';
import { StrawPaper } from '@/components/woven';
import { addDays, daysBetween, type PlannerDate } from '@/domain/dates';
import { weekDates, weekStart } from '@/domain/week';
import { useDays } from '@/features/today/use-days';
import { t } from '@/i18n';
import { colors, spacing, TAP } from '@/theme';

import { fitsGrid, GAP, gridBox } from './layout';
import { WeekDay } from './week-day';
import { WeekSummary } from './week-summary';

const HEADER = 52;

export function WeekScreen() {
  const insets = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const router = useRouter();
  const { today, dayOf, openDay } = useDays();

  const thisWeek = weekStart(today);
  // Page positions stay tied to the week the screen opened, even if a new week starts.
  const [openedOn] = useState(thisWeek);
  // null follows this week.
  const [picked, setPicked] = useState<PlannerDate | null>(null);
  const monday = picked ?? thisWeek;

  const goTo = (next: PlannerDate) => {
    setPicked(next === thisWeek ? null : next);
    AccessibilityInfo.announceForAccessibility(t.weekRangeSpoken(next));
  };
  const step = (weeks: number) => goTo(addDays(monday, weeks * 7));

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
            <View style={[styles.header, grid ? styles.oneRow : styles.wrap]}>
              {/* Large text gives the range its own line above the buttons. */}
              <AppText variant="bodyBold" accessibilityRole="header" accessibilityLabel={t.weekRangeSpoken(monday)} numberOfLines={grid ? 2 : undefined} adjustsFontSizeToFit={grid} minimumFontScale={0.7} style={[styles.range, grid ? styles.fill : styles.wide]}>
                {t.weekRange(monday)}
              </AppText>
              {monday !== thisWeek && (
                <Pressable accessibilityRole="button" accessibilityHint={t.thisWeek} onPress={() => goTo(thisWeek)} style={({ pressed }) => [styles.now, pressed && styles.pressed]}>
                  <AppText variant="control" style={styles.nowText}>{t.now}</AppText>
                </Pressable>
              )}
              <IconButton icon="up" label={t.previousWeek} onPress={() => step(-1)} />
              <IconButton icon="down" label={t.nextWeek} onPress={() => step(1)} />
              <IconButton icon="settings" label={t.settings} onPress={() => router.push('/settings')} />
            </View>
            {grid ? (
              <SwipePager index={daysBetween(openedOn, monday) / 7} height={pageHeight} onTurn={step}>
                {(offset) => <View style={styles.grid}>{boxes(addDays(monday, offset * 7), box)}</View>}
              </SwipePager>
            ) : (
              // The key starts each week at the top.
              <ScrollView key={monday} contentContainerStyle={styles.list}>{boxes(monday)}</ScrollView>
            )}
          </>
        )}
      </View>
    </View>
  );
}

function IconButton({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.icon, pressed && styles.pressed]}>
      <Icon name={icon} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.straw },
  fill: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingLeft: spacing.ms },
  oneRow: { height: HEADER },
  wrap: { flexWrap: 'wrap', justifyContent: 'flex-end' },
  range: { lineHeight: 20 },
  wide: { width: '100%', paddingRight: spacing.ms },
  icon: { width: TAP, height: TAP, alignItems: 'center', justifyContent: 'center' },
  now: { minHeight: TAP, justifyContent: 'center', paddingHorizontal: spacing.sm },
  nowText: { textDecorationLine: 'underline' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP, padding: GAP },
  list: { gap: GAP, padding: GAP },
  pressed: { opacity: 0.7 },
});

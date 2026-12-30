import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { AccessibilityInfo, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { FloatingButton } from '@/components/floating-button';
import { Icon } from '@/components/icon';
import { SwipePager } from '@/components/swipe-pager';
import { StrawPaper } from '@/components/woven';
import { billsDueOn } from '@/domain/bills';
import { addDays, daysBetween, type PlannerDate } from '@/domain/dates';
import { MEALS } from '@/domain/day';
import { weekDates, weekStart } from '@/domain/week';
import { useBills } from '@/features/bills/use-bills';
import { useDays } from '@/features/today/use-days';
import { t } from '@/i18n';
import { colors, spacing, TAP } from '@/theme';

import { WeekDay } from './week-day';

export function WeekScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { today, dayOf, edit, openDay } = useDays();
  const { bills, payments } = useBills();

  const thisWeek = weekStart(today);
  // Page positions stay tied to the week the screen opened, even if a new week starts.
  const [openedOn] = useState(thisWeek);
  // null follows this week.
  const [picked, setPicked] = useState<PlannerDate | null>(null);
  const monday = picked ?? thisWeek;

  const goTo = (next: PlannerDate) => {
    setPicked(next === thisWeek ? null : next);
    AccessibilityInfo.announceForAccessibility(t.weekRange(next));
  };
  const step = (weeks: number) => goTo(addDays(monday, weeks * 7));

  const open = useCallback(
    (date: PlannerDate) => {
      openDay(date);
      router.navigate('/');
    },
    [openDay, router],
  );

  const isEmpty = (date: PlannerDate) => {
    const { big3, blocks, meals } = dayOf(date);
    return big3.length === 0 && blocks.length === 0 && MEALS.every((meal) => !meals[meal]) && billsDueOn(bills, payments, date).length === 0;
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <StrawPaper />
      <View style={styles.header}>
        <View
          accessible
          accessibilityRole="header"
          accessibilityLabel={t.weekRange(monday)}
          accessibilityActions={[{ name: 'next', label: t.nextWeek }, { name: 'previous', label: t.previousWeek }]}
          onAccessibilityAction={(e) => step(e.nativeEvent.actionName === 'next' ? 1 : -1)}
          style={styles.fill}
        >
          <AppText variant="heading">{t.weekRange(monday)}</AppText>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={t.settings} onPress={() => router.push('/settings')} style={({ pressed }) => [styles.settings, pressed && styles.pressed]}>
          <Icon name="settings" />
        </Pressable>
      </View>

      <SwipePager index={daysBetween(openedOn, monday) / 7} onTurn={step}>
        {(offset) => {
          const dates = weekDates(addDays(monday, offset * 7));
          return (
            <ScrollView contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
              {dates.every(isEmpty) && <AppText variant="empty" style={styles.empty}>{t.weekEmpty}</AppText>}
              {dates.map((date) => <WeekDay key={date} date={date} day={dayOf(date)} today={today} edit={edit} onOpen={open} />)}
            </ScrollView>
          );
        }}
      </SwipePager>

      {monday !== thisWeek && <FloatingButton icon="today" text={t.now} hint={t.thisWeek} side="left" onPress={() => goTo(thisWeek)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.straw },
  fill: { flex: 1 },
  header: { minHeight: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.ml, borderBottomWidth: 1, borderColor: colors.line },
  settings: { width: TAP, height: TAP, alignItems: 'center', justifyContent: 'center', marginRight: -spacing.ms },
  // Room at the end for the floating button.
  page: { paddingBottom: 96 },
  empty: { paddingHorizontal: spacing.ml, paddingTop: spacing.ms },
  pressed: { opacity: 0.7 },
});

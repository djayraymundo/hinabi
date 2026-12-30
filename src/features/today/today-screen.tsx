import { useCallback, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withSpring, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { AppText } from '@/components/app-text';
import { Icon } from '@/components/icon';
import { StrawPaper } from '@/components/woven';
import { addDays, daysBetween, type PlannerDate } from '@/domain/dates';
import type { Sticker } from '@/domain/day';
import { stickerArt } from '@/features/stickers/art';
import { StickerTray } from '@/features/stickers/sticker-tray';
import { t } from '@/i18n';
import { colors, spacing, TAP } from '@/theme';

import { DayPage, type DayPageHandle } from './day-page';
import { DayPicker } from './day-picker';
import { settleSpring, turnPage } from './swipe';
import { dayActions, useDays } from './use-days';
import { useToday } from './use-today';

const UNDO_MS = 8000;

export function TodayScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const today = useToday();
  // Page positions and sample days stay tied to the date the app opened, even if midnight passes.
  const [openedOn] = useState(today);
  // null follows today, so the sheet moves on by itself after midnight.
  const [picked, setPicked] = useState<PlannerDate | null>(null);
  const date = picked ?? today;
  const { dayOf, edit } = useDays(openedOn);

  const [open, setOpen] = useState<'stickers' | 'date' | null>(null);
  const close = () => setOpen(null);
  const openPicker = useCallback(() => setOpen('date'), []);
  const page = useRef<DayPageHandle>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  // Looked up on the open day, so a selection can never outlive its sticker.
  const selected = dayOf(date).stickers.some((s) => s.id === selectedId) ? selectedId : null;

  const [removed, setRemoved] = useState<{ date: PlannerDate; sticker: Sticker } | null>(null);
  const onRemoveSticker = useCallback((from: PlannerDate, sticker: Sticker) => {
    setSelectedId(null);
    setRemoved({ date: from, sticker });
    AccessibilityInfo.announceForAccessibility(t.stickerRemoved(stickerArt[sticker.art].name));
  }, []);
  useEffect(() => {
    if (!removed) return;
    const timer = setTimeout(() => setRemoved(null), UNDO_MS);
    return () => clearTimeout(timer);
  }, [removed]);

  const goTo = useCallback(
    (next: PlannerDate) => {
      setSelectedId(null);
      setPicked(next === today ? null : next);
      AccessibilityInfo.announceForAccessibility(t.date(next));
    },
    [today],
  );
  const step = (days: number) => goTo(addDays(date, days));

  // Every day has a fixed place in one long row, so nothing jumps when the date changes mid-swipe.
  const index = daysBetween(openedOn, date);
  const row = useSharedValue(0);
  const settled = useRef({ index, width });
  useEffect(() => {
    const from = settled.current;
    settled.current = { index, width };
    const next = -index * width;
    // After a swipe this is the spring already running, which simply carries on.
    if (from.width === width && Math.abs(from.index - index) === 1) row.set(withSpring(next, { overshootClamping: true }));
    else if (from.width !== width || from.index !== index) row.set(next);
  }, [index, width, row]);

  const grabbedAt = useSharedValue(0);
  const swipe = usePanGesture({
    enabled: selected === null,
    maxPointers: 1,
    // Clearly sideways only: 5 up or down before 10 across leaves the touch to scrolling.
    activeOffsetX: [-10, 10],
    failOffsetY: [-5, 5],
    onActivate: (e) => {
      // Picks the row up where it is, even while it is still settling.
      cancelAnimation(row);
      grabbedAt.set(row.get() - e.translationX);
    },
    onUpdate: (e) => {
      const at = grabbedAt.get() + e.translationX;
      // Only the days on each side are ready.
      row.set(Math.min((1 - index) * width, Math.max((-1 - index) * width, at)));
    },
    onDeactivate: (e) => {
      const turn = e.canceled ? 0 : turnPage(row.get() + index * width, e.velocityX, width);
      row.set(withSpring(-(index + turn) * width, settleSpring(e.velocityX)));
      if (turn !== 0) scheduleOnRN(step, turn);
    },
  });

  return (
    // The top inset covers the status bar and the camera cutout, so the band always starts below both.
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <StrawPaper />
      <GestureDetector gesture={swipe}>
        <View style={styles.fill} collapsable={false}>
          {[-1, 0, 1].map((offset) => {
            const d = addDays(date, offset);
            const current = offset === 0;
            return (
              <PageSlot key={d} row={row} left={(index + offset) * width} current={current}>
                <DayPage
                  ref={current ? page : undefined}
                  date={d}
                  openedOn={openedOn}
                  day={dayOf(d)}
                  nextDay={dayOf(addDays(d, 1))}
                  width={width}
                  selectedSticker={current ? selected : null}
                  edit={edit}
                  onGoTo={goTo}
                  onPickDate={openPicker}
                  onSelectSticker={setSelectedId}
                  onRemoveSticker={onRemoveSticker}
                />
              </PageSlot>
            );
          })}
        </View>
      </GestureDetector>

      {/* Out of the way while a sticker is being placed. */}
      {!selected && date !== today && (
        <Pressable accessibilityRole="button" accessibilityHint={t.nowLabel} onPress={() => goTo(today)} style={({ pressed }) => [styles.floating, styles.now, pressed && styles.pressed]}>
          <Icon name="today" size={22} />
          <AppText variant="control">{t.now}</AppText>
        </Pressable>
      )}
      {!selected && (
        <Pressable accessibilityRole="button" accessibilityHint={t.stickerTray} onPress={() => setOpen('stickers')} style={({ pressed }) => [styles.floating, styles.stickerButton, pressed && styles.pressed]}>
          <Icon name="sticker" size={22} color={colors.onTalong} />
          <AppText variant="control" style={styles.onTalong}>{t.sticker}</AppText>
        </Pressable>
      )}
      {!selected && removed?.date === date && (
        <View style={[styles.floating, styles.undo]}>
          <AppText style={[styles.onTalong, styles.fill]}>{t.stickerRemoved(stickerArt[removed.sticker.art].name)}</AppText>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              dayActions(removed.date, edit).restoreSticker(removed.sticker);
              setRemoved(null);
            }}
            style={({ pressed }) => [styles.undoButton, pressed && styles.pressed]}
          >
            <AppText variant="control" style={styles.undoText}>{t.undo}</AppText>
          </Pressable>
        </View>
      )}

      <StickerTray visible={open === 'stickers'} onClose={close} onPick={(art) => { close(); page.current?.addSticker(art); }} />
      <DayPicker visible={open === 'date'} date={date} onClose={close} onPick={goTo} />
    </View>
  );
}

type SlotProps = PropsWithChildren<{ row: SharedValue<number>; left: number; current: boolean }>;

/** Moves each page by itself, so touches always land inside its bounds. */
function PageSlot({ row, left, current, children }: SlotProps) {
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: row.get() + left }] }));
  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, style]}
      accessibilityElementsHidden={!current}
      importantForAccessibility={current ? 'auto' : 'no-hide-descendants'}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.straw, overflow: 'hidden' },
  fill: { flex: 1 },
  floating: { position: 'absolute', bottom: spacing.md, minHeight: TAP, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md, borderRadius: TAP / 2, boxShadow: '0 3px 8px rgba(59, 31, 58, 0.35)' },
  stickerButton: { right: spacing.md, backgroundColor: colors.talong },
  now: { left: spacing.md, backgroundColor: colors.straw, borderWidth: 1.5, borderColor: colors.talong },
  undo: { left: spacing.md, right: spacing.md, bottom: spacing.md + TAP + spacing.sm, backgroundColor: colors.talong },
  undoButton: { minHeight: TAP, minWidth: TAP, justifyContent: 'center', alignItems: 'flex-end' },
  undoText: { color: colors.dilaw, textDecorationLine: 'underline' },
  onTalong: { color: colors.onTalong },
  pressed: { opacity: 0.7 },
});

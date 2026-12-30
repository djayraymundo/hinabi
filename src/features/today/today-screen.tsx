import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FloatingButton } from '@/components/floating-button';
import { NoticeBar, UNDO_MS } from '@/components/notice-bar';
import { useHoldSwipes } from '@/components/swipe-lock';
import { StrawPaper } from '@/components/woven';
import { addDays, daysBetween, type PlannerDate } from '@/domain/dates';
import type { Sticker } from '@/domain/day';
import { stickerArt } from '@/features/stickers/art';
import { StickerTray } from '@/features/stickers/sticker-tray';
import { t } from '@/i18n';
import { colors, spacing, TAP } from '@/theme';

import { DayPage, type DayPageHandle } from './day-page';
import { DayPager, DaySlot } from './day-pager';
import { DayPicker } from './day-picker';
import { dayActions, useDays } from './use-days';

export function TodayScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const { today, date, dayOf, edit, openDay } = useDays();

  const [open, setOpen] = useState<'stickers' | 'date' | null>(null);
  const close = () => setOpen(null);
  const openPicker = useCallback(() => setOpen('date'), []);
  const page = useRef<DayPageHandle>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  // Looked up on the open day, so a selection can never outlive its sticker.
  const selected = dayOf(date).stickers.some((s) => s.id === selectedId) ? selectedId : null;
  useHoldSwipes(selected !== null);
  // Leaving the tab puts the sticker down, so it cannot hold swipes on the other tabs.
  useFocusEffect(useCallback(() => () => setSelectedId(null), []));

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

  // The open day's place in the column. Longer jumps, and days opened from Week, change in place without sliding.
  const [place, setPlace] = useState(0);
  const goTo = useCallback(
    (next: PlannerDate) => {
      const by = daysBetween(date, next);
      if (Math.abs(by) === 1) setPlace(place + by);
      setSelectedId(null);
      openDay(next);
      AccessibilityInfo.announceForAccessibility(t.date(next));
    },
    [date, place, openDay],
  );

  return (
    // The top inset covers the status bar and the camera cutout, so the band always starts below both.
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <StrawPaper />
      <DayPager place={place}>
        {(offset, slide) => {
          const d = addDays(date, offset);
          const current = offset === 0;
          return (
            // The key opens each day at its top.
            <DaySlot key={d} slide={slide} place={place + offset} current={current}>
              <DayPage
                ref={current ? page : undefined}
                slide={slide}
                place={place + offset}
                current={current}
                date={d}
                today={today}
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
            </DaySlot>
          );
        }}
      </DayPager>

      {/* Out of the way while a sticker is being placed. */}
      {!selected && date !== today && <FloatingButton icon="today" text={t.now} hint={t.nowLabel} side="left" onPress={() => goTo(today)} />}
      {!selected && <FloatingButton icon="sticker" text={t.sticker} hint={t.stickerTray} side="right" dark onPress={() => setOpen('stickers')} />}
      {!selected && removed?.date === date && (
        <NoticeBar
          text={t.stickerRemoved(stickerArt[removed.sticker.art].name)}
          onUndo={() => {
            if (dayActions(removed.date, edit).restoreSticker(removed.sticker)) setRemoved(null);
          }}
          style={styles.undo}
        />
      )}

      <StickerTray visible={open === 'stickers'} onClose={close} onPick={(art) => { close(); page.current?.addSticker(art); }} />
      <DayPicker visible={open === 'date'} date={date} onClose={close} onPick={goTo} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.straw, overflow: 'hidden' },
  undo: { bottom: spacing.md + TAP + spacing.sm },
});

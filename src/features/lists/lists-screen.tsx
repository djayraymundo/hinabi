import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Icon } from '@/components/icon';
import { NoticeBar, UNDO_MS } from '@/components/notice-bar';
import { StrawPaper } from '@/components/woven';
import { Bayarin } from '@/features/bills/bayarin';
import { Palengke } from '@/features/palengke/palengke';
import { usePalengke } from '@/features/palengke/use-palengke';
import { t } from '@/i18n';
import { colors, spacing, TAP } from '@/theme';

const CONFIRM_MS = 3000;
const LISTS = ['bayarin', 'palengke'] as const;

/** Shows a short message, with an undo when there is something to undo. The undo returns false if it could not be saved. */
export type Notify = (text: string, undo?: () => boolean) => void;

export function ListsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  // Kept in the route, so the payday summary on Today can always open Bayarin.
  const list = useLocalSearchParams<{ list?: string }>().list === 'palengke' ? 'palengke' : 'bayarin';
  const palengke = usePalengke();

  const [notice, setNotice] = useState<{ text: string; undo?: () => boolean } | null>(null);
  const notify: Notify = useCallback((text, undo) => {
    setNotice({ text, undo });
    AccessibilityInfo.announceForAccessibility(text);
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), notice.undo ? UNDO_MS : CONFIRM_MS);
    return () => clearTimeout(timer);
  }, [notice]);
  const undo = notice?.undo;

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <StrawPaper />
      <View style={styles.header}>
        <AppText variant="date" accessibilityRole="header" style={styles.fill}>{t.tabs.lists}</AppText>
        <Pressable accessibilityRole="button" accessibilityLabel={t.settings} onPress={() => router.push('/settings')} style={({ pressed }) => [styles.settings, pressed && styles.pressed]}>
          <Icon name="settings" />
        </Pressable>
      </View>
      <View accessibilityRole="tablist" style={styles.tabs}>
        {LISTS.map((name) => {
          const selected = name === list;
          return (
            <Pressable
              key={name}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              onPress={() => router.setParams({ list: name })}
              style={({ pressed }) => [styles.tab, selected && styles.tabOn, pressed && styles.pressed]}
            >
              <AppText variant={selected ? 'bodyBold' : 'control'}>{t[name]}</AppText>
            </Pressable>
          );
        })}
      </View>
      {list === 'bayarin' ? <Bayarin notify={notify} /> : <Palengke list={palengke} notify={notify} />}
      {notice && <NoticeBar text={notice.text} onUndo={undo && (() => { if (undo()) setNotice(null); })} />}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.straw },
  fill: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.ml, paddingTop: spacing.xs },
  settings: { width: TAP, height: TAP, alignItems: 'center', justifyContent: 'center', marginRight: -spacing.ms },
  tabs: { flexDirection: 'row', marginHorizontal: spacing.ml, borderBottomWidth: 1, borderColor: colors.line },
  tab: { flex: 1, minHeight: TAP, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 3, borderColor: 'transparent' },
  tabOn: { borderColor: colors.talong },
  pressed: { opacity: 0.6 },
});

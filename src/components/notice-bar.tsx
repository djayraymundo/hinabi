import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { t } from '@/i18n';
import { colors, spacing, TAP } from '@/theme';

import { AppText } from './app-text';

/** How long a notice with an undo stays. */
export const UNDO_MS = 8000;

/** A short message floating near the bottom, with an optional undo. */
export function NoticeBar({ text, onUndo, style }: { text: string; onUndo?: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.bar, style]}>
      <AppText style={styles.text}>{text}</AppText>
      {onUndo && (
        <Pressable accessibilityRole="button" onPress={onUndo} style={({ pressed }) => [styles.undo, pressed && styles.pressed]}>
          <AppText variant="control" style={styles.undoText}>{t.undo}</AppText>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { position: 'absolute', left: spacing.md, right: spacing.md, bottom: spacing.md, minHeight: TAP, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md, borderRadius: TAP / 2, backgroundColor: colors.talong, boxShadow: '0 3px 8px rgba(59, 31, 58, 0.35)' },
  text: { flex: 1, color: colors.onTalong },
  undo: { minHeight: TAP, minWidth: TAP, justifyContent: 'center', alignItems: 'flex-end' },
  undoText: { color: colors.dilaw, textDecorationLine: 'underline' },
  pressed: { opacity: 0.7 },
});

import { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { t } from '@/i18n';
import { colors, spacing, TAP } from '@/theme';

export function OpenFailed({ error, onRetry }: { error: Error; onRetry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.body}>
      <AppText variant="date" accessibilityRole="header">{t.openFailed}</AppText>
      <AppText>{t.openFailedBody}</AppText>
      <Pressable accessibilityRole="button" onPress={onRetry} style={({ pressed }) => [styles.retry, pressed && styles.pressed]}>
        <AppText variant="control" style={styles.retryText}>{t.tryAgain}</AppText>
      </Pressable>
      <AppText variant="note">{error.message}</AppText>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.straw },
  body: { flexGrow: 1, justifyContent: 'center', gap: spacing.md, padding: spacing.lg },
  retry: { minHeight: TAP, justifyContent: 'center', alignSelf: 'flex-start', paddingHorizontal: spacing.lg, borderRadius: TAP / 2, backgroundColor: colors.talong },
  retryText: { color: colors.onTalong },
  pressed: { opacity: 0.7 },
});

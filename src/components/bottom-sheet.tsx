import type { PropsWithChildren } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '@/i18n';
import { colors, spacing, TAP } from '@/theme';

import { AppText } from './app-text';
import { useHoldSwipes } from './swipe-lock';

type Props = PropsWithChildren<{ title: string; visible: boolean; onClose: () => void; closeLabel?: string }>;

/** A small tray from the bottom edge. Android back, the backdrop, and the button all close it. */
export function BottomSheet({ title, visible, onClose, closeLabel = t.close, children }: Props) {
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  useHoldSwipes(visible);
  return (
    <Modal transparent statusBarTranslucent navigationBarTranslucent visible={visible} onRequestClose={onClose} animationType={reducedMotion ? 'none' : 'fade'}>
      <KeyboardAvoidingView behavior="padding" style={styles.fill}>
        {/* Hidden from screen readers: the labelled button below does the same thing. */}
        <Pressable style={styles.backdrop} onPress={onClose} accessible={false} importantForAccessibility="no" />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.md }]} accessibilityViewIsModal>
          <View style={styles.header}>
            <AppText variant="heading" accessibilityRole="header" style={styles.title}>
              {title}
            </AppText>
            <Pressable accessibilityRole="button" onPress={onClose} style={({ pressed }) => [styles.close, pressed && styles.pressed]}>
              <AppText variant="control">{closeLabel}</AppText>
            </Pressable>
          </View>
          <ScrollView style={styles.body} keyboardShouldPersistTaps="handled">{children}</ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: colors.scrim },
  sheet: { maxHeight: '80%', flexShrink: 1, backgroundColor: colors.straw, paddingHorizontal: spacing.ml, paddingTop: spacing.sm, borderTopWidth: 1, borderColor: colors.line },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  title: { flex: 1 },
  close: { minHeight: TAP, minWidth: TAP, justifyContent: 'center', alignItems: 'flex-end' },
  body: { flexGrow: 0 },
  pressed: { opacity: 0.6 },
});

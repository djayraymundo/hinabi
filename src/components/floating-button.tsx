import { Pressable, StyleSheet } from 'react-native';

import { colors, spacing, TAP } from '@/theme';

import { AppText } from './app-text';
import { Icon, type IconName } from './icon';

type Props = { icon: IconName; text: string; hint: string; side: 'left' | 'right'; dark?: boolean; onPress: () => void };

/** A rounded button floating at the bottom of a screen. */
export function FloatingButton({ icon, text, hint, side, dark = false, onPress }: Props) {
  return (
    <Pressable accessibilityRole="button" accessibilityHint={hint} onPress={onPress} style={({ pressed }) => [styles.button, styles[side], dark ? styles.dark : styles.light, pressed && styles.pressed]}>
      <Icon name={icon} size={22} color={dark ? colors.onTalong : colors.talong} />
      <AppText variant="control" style={dark && styles.onDark}>{text}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { position: 'absolute', bottom: spacing.md, minHeight: TAP, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md, borderRadius: TAP / 2, boxShadow: '0 3px 8px rgba(59, 31, 58, 0.35)' },
  left: { left: spacing.md },
  right: { right: spacing.md },
  dark: { backgroundColor: colors.talong },
  light: { backgroundColor: colors.straw, borderWidth: 1.5, borderColor: colors.talong },
  onDark: { color: colors.onTalong },
  pressed: { opacity: 0.7 },
});

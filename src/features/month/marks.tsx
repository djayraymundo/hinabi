import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { useProfile } from '@/features/settings/use-profile';
import { t } from '@/i18n';
import { colors, spacing, TAP } from '@/theme';

export const MARKS = ['plan', 'unpaid', 'paid', 'sahod', 'holiday'] as const;
export type MarkKind = (typeof MARKS)[number];

/** A circle, filled or outlined square, diamond, or triangle, so each reads without its color. */
export const Mark = ({ kind }: { kind: MarkKind }) => <View style={styles[kind]} />;

/** What the shapes mean. Tapping it hides or shows them. */
export function Legend() {
  const { profile, save } = useProfile();
  const open = profile.showLegend;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={open ? t.hideLegend : t.showLegend}
      accessibilityState={{ expanded: open }}
      onPress={() => save({ showLegend: !open })}
      style={({ pressed }) => [styles.legend, pressed && styles.pressed]}
    >
      {open && MARKS.map((kind) => (
        <View key={kind} style={styles.item}>
          <Mark kind={kind} />
          <AppText style={styles.text}>{t.mark[kind]}</AppText>
        </View>
      ))}
      {open && profile.showPeligro && (
        <View style={styles.item}>
          <View style={[styles.swatch, peligroBox]} />
          <AppText style={styles.text}>{t.paydayMark.peligro}</AppText>
        </View>
      )}
      <AppText variant="control" style={[styles.text, styles.toggle]}>{open ? t.hide : t.showLegend}</AppText>
    </Pressable>
  );
}

/** The dashed edge keeps Petsa de Peligro from relying on color alone. */
export const peligroBox = { backgroundColor: colors.fiberLight, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.hint } as const;

const SIZE = 8;
const styles = StyleSheet.create({
  plan: { width: SIZE, height: SIZE, borderRadius: SIZE / 2, backgroundColor: colors.talong },
  unpaid: { width: SIZE, height: SIZE, backgroundColor: colors.ube },
  paid: { width: SIZE, height: SIZE, borderWidth: 1.5, borderColor: colors.ube },
  sahod: { width: SIZE - 1, height: SIZE - 1, backgroundColor: colors.dahon, transform: [{ rotate: '45deg' }] },
  holiday: { width: 0, height: 0, borderLeftWidth: SIZE / 2, borderRightWidth: SIZE / 2, borderBottomWidth: SIZE, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: colors.magenta },
  legend: { minHeight: TAP, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', alignContent: 'center', justifyContent: 'center', columnGap: spacing.ms, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  item: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  swatch: { width: 14, height: 14 },
  text: { fontSize: 15, lineHeight: 20 },
  toggle: { textDecorationLine: 'underline' },
  pressed: { opacity: 0.7 },
});

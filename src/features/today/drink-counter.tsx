import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Icon } from '@/components/icon';
import { t } from '@/i18n';
import { spacing, TAP } from '@/theme';

type Props = { name: string; count: number; cells: number; color: string; onChange: (amount: 1 | -1) => void };

/** Fills like woven cells. Going past `cells` adds more. */
export function DrinkCounter({ name, count, cells, color, onChange }: Props) {
  const { fontScale } = useWindowDimensions();
  return (
    <View style={styles.row}>
      <View style={styles.count} accessible accessibilityLabel={t.drinkCount(name, count)} accessibilityLiveRegion="polite">
        <AppText variant="entry" style={{ width: 56 * fontScale }}>{name}</AppText>
        <View style={styles.cells}>
          {Array.from({ length: Math.max(cells, count) }, (_, i) => (
            <View key={i} style={[styles.cell, { borderColor: color }, i < count && { backgroundColor: color }]} />
          ))}
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t.less(name)}
        accessibilityState={{ disabled: count === 0 }}
        disabled={count === 0}
        onPress={() => onChange(-1)}
        style={({ pressed }) => [styles.button, (pressed || count === 0) && styles.dim]}
      >
        <Icon name="minus" strokeWidth={2.2} />
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={t.more(name)} onPress={() => onChange(1)} style={({ pressed }) => [styles.button, pressed && styles.dim]}>
        <Icon name="plus" strokeWidth={2.2} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 60 },
  count: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  cells: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 3 },
  cell: { width: 16, height: 28, borderWidth: 1.5 },
  button: { width: TAP, height: TAP, alignItems: 'center', justifyContent: 'center' },
  dim: { opacity: 0.4 },
});

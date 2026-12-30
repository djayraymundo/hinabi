import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/app-text';
import type { Meal } from '@/domain/day';
import { t } from '@/i18n';
import { colors, spacing, TAP } from '@/theme';

const MEALS: Meal[] = ['almusal', 'tanghalian', 'merienda', 'hapunan'];

export function Meals({ meals, suggestions }: { meals: Record<Meal, string>; suggestions: string[] }) {
  const { fontScale } = useWindowDimensions();
  return (
    <View>
      {MEALS.map((meal) => (
        <View key={meal} style={styles.row} accessible>
          <AppText style={{ width: 92 * fontScale }}>{t.meal[meal]}</AppText>
          <AppText variant={meals[meal] ? 'entry' : 'empty'} style={styles.text}>{meals[meal] || t.mealEmpty[meal]}</AppText>
        </View>
      ))}
      {/* Display only until text entry is built, so these are not announced as buttons. */}
      <View style={styles.chips}>
        {suggestions.map((name) => (
          <View key={name} style={styles.chip}>
            <AppText variant="control" style={styles.chipText}>{name}</AppText>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', minHeight: TAP, paddingVertical: spacing.sm, borderBottomWidth: 1, borderColor: colors.line },
  text: { flexGrow: 1, flexShrink: 1, flexBasis: 160 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.ms },
  chip: { minHeight: TAP, justifyContent: 'center', paddingHorizontal: spacing.ms, borderWidth: 1.5, borderColor: colors.talong },
  chipText: { fontSize: 16 },
});

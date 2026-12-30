import { useState } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { EntrySheet } from '@/components/entry-sheet';
import { MEALS, nextEmptyMeal, type Meal } from '@/domain/day';
import { t } from '@/i18n';
import { colors, spacing, TAP } from '@/theme';

type Props = { meals: Record<Meal, string>; suggestions: string[]; onSave: (meal: Meal, text: string) => void };

export function Meals({ meals, suggestions, onSave }: Props) {
  const { fontScale } = useWindowDimensions();
  const [editing, setEditing] = useState<Meal | null>(null);
  const next = nextEmptyMeal(meals);

  const fill = (name: string) => {
    if (!next) return;
    onSave(next, name);
    AccessibilityInfo.announceForAccessibility(`${t.meal[next]}, ${name}`);
  };

  return (
    <View>
      {MEALS.map((meal) => (
        <Pressable
          key={meal}
          accessibilityRole="button"
          accessibilityLabel={`${t.meal[meal]}, ${meals[meal] || t.mealEmpty[meal]}`}
          onPress={() => setEditing(meal)}
          style={({ pressed }) => [styles.row, pressed && styles.pressed]}
        >
          <AppText style={{ width: 92 * fontScale }}>{t.meal[meal]}</AppText>
          <AppText variant={meals[meal] ? 'entry' : 'empty'} style={styles.text}>{meals[meal] || t.mealEmpty[meal]}</AppText>
        </Pressable>
      ))}
      <View style={styles.chips}>
        {suggestions.map((name) => (
          <Pressable
            key={name}
            accessibilityRole="button"
            accessibilityLabel={next ? t.fillMeal(name, t.meal[next]) : `${name}, ${t.mealsFull}`}
            accessibilityState={{ disabled: !next }}
            disabled={!next}
            onPress={() => fill(name)}
            style={({ pressed }) => [styles.chip, pressed && styles.pressed, !next && styles.full]}
          >
            <AppText variant="control" style={styles.chipText}>{name}</AppText>
          </Pressable>
        ))}
      </View>

      {editing && (
        <EntrySheet
          title={t.meal[editing]}
          text={meals[editing]}
          placeholder={t.mealEmpty[editing]}
          onSave={(text) => onSave(editing, text)}
          onDelete={() => onSave(editing, '')}
          onClose={() => setEditing(null)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', minHeight: TAP, paddingVertical: spacing.sm, borderBottomWidth: 1, borderColor: colors.line },
  text: { flexGrow: 1, flexShrink: 1, flexBasis: 160 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.ms },
  chip: { minHeight: TAP, justifyContent: 'center', paddingHorizontal: spacing.ms, borderWidth: 1.5, borderColor: colors.talong },
  chipText: { fontSize: 16 },
  pressed: { opacity: 0.7 },
  full: { opacity: 0.4 },
});

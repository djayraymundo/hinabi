import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { PAYDAY_PRESETS, togglePayday, type PaydayDays } from '@/domain/payday';
import { t } from '@/i18n';
import { colors, spacing, TAP } from '@/theme';

const MONTH_DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

export function PaydayPicker({ days, onChange }: { days: PaydayDays; onChange: (days: PaydayDays) => void }) {
  const preset = PAYDAY_PRESETS.findIndex((p) => p.join() === days.join());
  const [other, setOther] = useState(days.length > 0 && preset === -1);
  return (
    <View>
      <View accessibilityRole="radiogroup" accessibilityLabel={t.paydayDays}>
        {PAYDAY_PRESETS.map((p, i) => (
          <Choice key={i} label={t.paydayPreset(p)} checked={!other && preset === i} onPress={() => { setOther(false); onChange(p); }} />
        ))}
        <Choice label={t.paydayOther} checked={other} onPress={() => setOther(true)} />
      </View>
      {other && (
        <>
          <AppText variant="note" style={styles.note}>{t.paydayOtherNote}</AppText>
          <View style={styles.grid}>
            {MONTH_DAYS.map((day) => {
              const checked = days.includes(day);
              return (
                <Pressable
                  key={day}
                  accessibilityRole="checkbox"
                  accessibilityLabel={t.paydayDay(day)}
                  accessibilityState={{ checked }}
                  onPress={() => onChange(togglePayday(days, day))}
                  style={({ pressed }) => [styles.day, checked && styles.dayOn, pressed && styles.pressed]}
                >
                  <AppText variant={checked ? 'bodyBold' : 'control'} style={checked && styles.onTalong}>{day}</AppText>
                </Pressable>
              );
            })}
          </View>
        </>
      )}
    </View>
  );
}

function Choice({ label, checked, onPress }: { label: string; checked: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="radio" accessibilityState={{ checked }} onPress={onPress} style={({ pressed }) => [styles.choice, pressed && styles.pressed]}>
      <View style={styles.ring}>{checked && <View style={styles.dot} />}</View>
      <AppText variant="entry" style={styles.label}>{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  choice: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: spacing.ms, borderBottomWidth: 1, borderColor: colors.line },
  ring: { width: 24, height: 24, borderWidth: 2, borderColor: colors.talong, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 14, height: 14, backgroundColor: colors.magenta },
  label: { flex: 1 },
  note: { marginTop: spacing.ms },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginTop: spacing.sm },
  day: { minWidth: TAP, minHeight: TAP, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.line },
  dayOn: { backgroundColor: colors.talong, borderColor: colors.talong },
  onTalong: { color: colors.onTalong },
  pressed: { opacity: 0.6 },
});

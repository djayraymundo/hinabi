import { useRouter } from 'expo-router';
import { useState } from 'react';
import { AccessibilityInfo, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { EntrySheet } from '@/components/entry-sheet';
import { Icon, type IconName } from '@/components/icon';
import { StrawPaper } from '@/components/woven';
import { PELIGRO_MAX } from '@/domain/profile';
import { t } from '@/i18n';
import { colors, spacing, TAP } from '@/theme';

import { PaydayPicker } from './payday-picker';
import { useProfile } from './use-profile';

export function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { profile, save, reset } = useProfile();
  const [editingName, setEditingName] = useState(false);
  const setPeligroDays = (peligroDays: number) => {
    save({ peligroDays });
    AccessibilityInfo.announceForAccessibility(t.peligroDays(peligroDays));
  };
  return (
    <View style={styles.fill}>
      <StrawPaper />
      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + spacing.lg }]}>
        <AppText variant="heading" accessibilityRole="header">{t.name}</AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.edit(profile.name || t.noName)}
          onPress={() => setEditingName(true)}
          style={({ pressed }) => [styles.row, pressed && styles.pressed]}
        >
          <AppText variant={profile.name ? 'entry' : 'empty'} style={styles.fill}>{profile.name || t.noName}</AppText>
          <Icon name="right" size={20} />
        </Pressable>

        <AppText variant="heading" accessibilityRole="header" style={styles.heading}>{t.paydayDays}</AppText>
        <PaydayPicker days={profile.payday} onChange={(payday) => save({ payday })} />
        <SwitchRow label={t.movePayday} value={profile.movePayday} onChange={(movePayday) => save({ movePayday })} />
        <SwitchRow label={t.showPeligro} value={profile.showPeligro} onChange={(showPeligro) => save({ showPeligro })} />
        {profile.showPeligro && (
          <View style={styles.row}>
            <AppText style={styles.fill}>{t.peligroDays(profile.peligroDays)}</AppText>
            <StepButton icon="minus" label={t.less(t.peligroUnit)} disabled={profile.peligroDays <= 1} onPress={() => setPeligroDays(profile.peligroDays - 1)} />
            <StepButton icon="plus" label={t.more(t.peligroUnit)} disabled={profile.peligroDays >= PELIGRO_MAX} onPress={() => setPeligroDays(profile.peligroDays + 1)} />
          </View>
        )}

        {/* Temporary, for testing. Remove before release. */}
        <Pressable
          accessibilityRole="button"
          onPress={() => { reset(); router.dismissTo('/'); }}
          style={({ pressed }) => [styles.repeat, pressed && styles.pressed]}
        >
          <AppText variant="control" style={styles.link}>{t.repeatWelcome}</AppText>
        </Pressable>
        <AppText variant="note">{t.repeatWelcomeNote}</AppText>
      </ScrollView>
      {editingName && (
        <EntrySheet
          title={t.name}
          text={profile.name}
          placeholder={t.askName}
          onSave={(name) => save({ name })}
          onDelete={() => save({ name: '' })}
          onClose={() => setEditingName(false)}
        />
      )}
    </View>
  );
}

function SwitchRow({ label, value, onChange }: { label: string; value: boolean; onChange: (value: boolean) => void }) {
  return (
    <View style={styles.row}>
      <AppText style={styles.fill}>{label}</AppText>
      <Switch accessibilityLabel={label} value={value} onValueChange={onChange} trackColor={{ true: colors.dahon, false: colors.line }} thumbColor={colors.onDye} />
    </View>
  );
}

function StepButton({ icon, label, disabled, onPress }: { icon: IconName; label: string; disabled: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.step, disabled && styles.dim, pressed && styles.pressed]}>
      <Icon name={icon} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  body: { paddingHorizontal: spacing.ml, paddingTop: spacing.md },
  heading: { marginTop: spacing.lg },
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: spacing.ms, borderBottomWidth: 1, borderColor: colors.line },
  step: { width: TAP, height: TAP, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.line },
  dim: { opacity: 0.4 },
  repeat: { minHeight: TAP, justifyContent: 'center', alignSelf: 'flex-start', marginTop: spacing.xl },
  link: { textDecorationLine: 'underline' },
  pressed: { opacity: 0.6 },
});

import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { EntrySheet } from '@/components/entry-sheet';
import { Icon } from '@/components/icon';
import { StrawPaper } from '@/components/woven';
import { t } from '@/i18n';
import { colors, spacing, TAP } from '@/theme';

import { PaydayPicker } from './payday-picker';
import { useProfile } from './use-profile';

export function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { profile, save, reset } = useProfile();
  const [editingName, setEditingName] = useState(false);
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
        <View style={styles.row}>
          <AppText style={styles.fill}>{t.movePayday}</AppText>
          <Switch
            accessibilityLabel={t.movePayday}
            value={profile.movePayday}
            onValueChange={(movePayday) => save({ movePayday })}
            trackColor={{ true: colors.dahon, false: colors.line }}
            thumbColor={colors.onDye}
          />
        </View>

        {/* Temporary, for testing. Remove before release. */}
        <Pressable
          accessibilityRole="button"
          onPress={() => { reset(); router.dismissTo('/'); }}
          style={({ pressed }) => [styles.repeat, pressed && styles.pressed]}
        >
          <AppText variant="control" style={styles.link}>{t.repeatWelcome}</AppText>
        </Pressable>
        <AppText variant="note">{t.repeatWelcomeNote}</AppText>
        <AppText variant="note" style={styles.heading}>{t.sampleNote}</AppText>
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

const styles = StyleSheet.create({
  fill: { flex: 1 },
  body: { paddingHorizontal: spacing.ml, paddingTop: spacing.md },
  heading: { marginTop: spacing.lg },
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: spacing.ms, borderBottomWidth: 1, borderColor: colors.line },
  repeat: { minHeight: TAP, justifyContent: 'center', alignSelf: 'flex-start', marginTop: spacing.xl },
  link: { textDecorationLine: 'underline' },
  pressed: { opacity: 0.6 },
});

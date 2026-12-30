import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { t } from '@/i18n';
import { spacing, TAP } from '@/theme';

import { AppText } from './app-text';
import { Icon, type IconName } from './icon';

/** Height when everything is in one row. */
export const HEADER = 52;

type Props = {
  title: string;
  spokenTitle?: string;
  /** Large text gives the title its own line above the buttons. */
  oneRow: boolean;
  previousLabel: string;
  nextLabel: string;
  nowHint: string;
  onStep: (by: 1 | -1) => void;
  /** Left out when the open week or month is the current one. */
  onNow?: () => void;
};

/** The top of Week and Month: what is open, a way back to now, the arrows, and Settings. */
export function PeriodHeader({ title, spokenTitle, oneRow, previousLabel, nextLabel, nowHint, onStep, onNow }: Props) {
  const router = useRouter();
  return (
    <View style={[styles.header, oneRow ? styles.oneRow : styles.wrap]}>
      <AppText variant="bodyBold" accessibilityRole="header" accessibilityLabel={spokenTitle} numberOfLines={oneRow ? 2 : undefined} adjustsFontSizeToFit={oneRow} minimumFontScale={0.7} style={[styles.title, oneRow ? styles.fill : styles.wide]}>
        {title}
      </AppText>
      {onNow && (
        <Pressable accessibilityRole="button" accessibilityHint={nowHint} onPress={onNow} style={({ pressed }) => [styles.now, pressed && styles.pressed]}>
          <AppText variant="control" style={styles.nowText}>{t.now}</AppText>
        </Pressable>
      )}
      <IconButton icon="up" label={previousLabel} onPress={() => onStep(-1)} />
      <IconButton icon="down" label={nextLabel} onPress={() => onStep(1)} />
      <IconButton icon="settings" label={t.settings} onPress={() => router.push('/settings')} />
    </View>
  );
}

function IconButton({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.icon, pressed && styles.pressed]}>
      <Icon name={icon} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingLeft: spacing.ms },
  oneRow: { height: HEADER },
  wrap: { flexWrap: 'wrap', justifyContent: 'flex-end' },
  title: { lineHeight: 20 },
  wide: { width: '100%', paddingRight: spacing.ms },
  icon: { width: TAP, height: TAP, alignItems: 'center', justifyContent: 'center' },
  now: { minHeight: TAP, justifyContent: 'center', paddingHorizontal: spacing.sm },
  nowText: { textDecorationLine: 'underline' },
  pressed: { opacity: 0.7 },
});

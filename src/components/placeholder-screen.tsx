import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '@/i18n';
import { spacing } from '@/theme';

import { AppText } from './app-text';
import { StrawPaper } from './woven';

export function PlaceholderScreen({ name, underHeader = false }: { name: string; underHeader?: boolean }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.fill}>
      <StrawPaper />
      <View style={[styles.body, { paddingTop: underHeader ? spacing.md : insets.top + spacing.lg }]}>
        {!underHeader && <AppText variant="date" accessibilityRole="header">{name}</AppText>}
        <AppText variant="empty">{t.notBuilt(name)}</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  body: { paddingHorizontal: spacing.ml, gap: spacing.sm },
});

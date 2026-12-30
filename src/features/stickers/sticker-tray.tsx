import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { BottomSheet } from '@/components/bottom-sheet';
import { t } from '@/i18n';
import { spacing } from '@/theme';

import { StickerArt, stickerArt } from './art';

export function StickerTray({ visible, onClose, onPick }: { visible: boolean; onClose: () => void; onPick: (art: string) => void }) {
  return (
    <BottomSheet title={t.stickerTray} visible={visible} onClose={onClose}>
      <View style={styles.grid}>
        {Object.entries(stickerArt).map(([id, { name }]) => (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityLabel={t.addSticker(name)}
            onPress={() => onPick(id)}
            style={({ pressed }) => [styles.item, pressed && styles.pressed]}
          >
            <View style={styles.art}>
              <StickerArt id={id} width={64} />
            </View>
            <AppText variant="control" style={styles.name}>{name}</AppText>
          </Pressable>
        ))}
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.sm },
  item: { width: '25%', alignItems: 'center', paddingVertical: spacing.sm },
  art: { height: 84, justifyContent: 'center' },
  name: { textAlign: 'center', fontSize: 15 },
  pressed: { opacity: 0.6 },
});

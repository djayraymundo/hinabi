import { useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { EntrySheet } from '@/components/entry-sheet';
import { WovenEdge } from '@/components/woven';
import type { TimeBlock } from '@/domain/day';
import { t } from '@/i18n';
import { colors, dyes, spacing, TAP } from '@/theme';

export const HOURS = Array.from({ length: 15 }, (_, i) => i + 7); // 7 AM to 9 PM

type Props = {
  blocks: TimeBlock[];
  /** Empty text clears the hour. */
  onSave: (hour: number, text: string) => void;
  onSlotLayout: (index: number, layout: { top: number; height: number }) => void;
};

export function Hours({ blocks, onSave, onSlotLayout }: Props) {
  const { fontScale } = useWindowDimensions();
  const [editing, setEditing] = useState<number | null>(null);
  return (
    <View style={styles.list}>
      {HOURS.map((hour, row) => {
        const index = blocks.findIndex((b) => b.hour === hour);
        const text = blocks[index]?.text;
        return (
          <Pressable
            key={hour}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            accessibilityRole="button"
            onPress={() => setEditing(hour)}
            accessibilityLabel={`${t.hour(hour)}, ${text ?? t.hourEmpty}`}
            onLayout={({ nativeEvent: { layout } }) => onSlotLayout(row, { top: layout.y, height: layout.height })}
          >
            <AppText variant="control" style={[styles.time, { width: 52 * fontScale }]}>{t.hour(hour)}</AppText>
            {text ? (
              <View style={styles.block}>
                <WovenEdge width={10} cell={5} color={dyes[index % dyes.length].solid} />
                <AppText variant="entry" style={styles.text}>{text}</AppText>
              </View>
            ) : (
              <View style={styles.free} />
            )}
          </Pressable>
        );
      })}

      {editing !== null && (
        <EntrySheet
          title={t.hour(editing)}
          text={blocks.find((b) => b.hour === editing)?.text ?? ''}
          placeholder={t.hourHint}
          onSave={(text) => onSave(editing, text)}
          onDelete={() => onSave(editing, '')}
          onClose={() => setEditing(null)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.xs },
  row: { flexDirection: 'row', minHeight: TAP },
  time: { fontSize: 16, paddingTop: spacing.ms },
  block: { flex: 1, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderLeftWidth: 0, borderColor: colors.line, backgroundColor: colors.straw },
  text: { flex: 1, paddingVertical: spacing.sm, paddingHorizontal: spacing.ms },
  free: { flex: 1, borderBottomWidth: 1, borderColor: colors.line },
  pressed: { opacity: 0.6 },
});

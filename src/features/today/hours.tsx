import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { WovenEdge } from '@/components/woven';
import type { TimeBlock } from '@/domain/day';
import { t } from '@/i18n';
import { colors, dyes, spacing, TAP } from '@/theme';

export const HOURS = Array.from({ length: 15 }, (_, i) => i + 7); // 7 AM to 9 PM

type Props = { blocks: TimeBlock[]; onSlotLayout: (index: number, layout: { top: number; height: number }) => void };

export function Hours({ blocks, onSlotLayout }: Props) {
  const { fontScale } = useWindowDimensions();
  return (
    <View style={styles.list}>
      {HOURS.map((hour, row) => {
        const index = blocks.findIndex((b) => b.hour === hour);
        const text = blocks[index]?.text;
        return (
          <View
            key={hour}
            style={styles.row}
            accessible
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
          </View>
        );
      })}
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
});

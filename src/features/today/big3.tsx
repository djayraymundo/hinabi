import { useState } from 'react';
import { AccessibilityInfo, Platform, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { BottomSheet } from '@/components/bottom-sheet';
import { EntrySheet } from '@/components/entry-sheet';
import { Icon } from '@/components/icon';
import { WovenEdge } from '@/components/woven';
import { BIG3_MAX, type Big3Item } from '@/domain/day';
import { t } from '@/i18n';
import { colors, dyes, spacing, TAP } from '@/theme';

type Props = {
  items: Big3Item[];
  tomorrow: Big3Item[];
  onToggle: (id: string) => void;
  onMove: (id: string, swapWithId?: string) => void;
  onSave: (text: string, item?: Big3Item) => void;
  onRemove: (id: string) => void;
};

export function Big3({ items, tomorrow, onToggle, onMove, onSave, onRemove }: Props) {
  const { fontScale } = useWindowDimensions();
  const [editing, setEditing] = useState<Big3Item | 'new' | null>(null);
  const [movingId, setMovingId] = useState<string | null>(null);

  const move = (id: string, swapWithId?: string) => {
    onMove(id, swapWithId);
    setMovingId(null);
    AccessibilityInfo.announceForAccessibility(t.movedToTomorrow);
  };

  return (
    <View style={styles.list}>
      {items.length === 0 && <AppText variant="empty">{t.big3Empty}</AppText>}
      {items.map((item, i) => {
        const dye = dyes[i % dyes.length];
        const ink = item.done ? colors.talong : colors.onDye;
        return (
          <View key={item.id} style={[styles.strip, { backgroundColor: item.done ? dye.soft : dye.solid }]}>
            <View style={styles.content}>
              {/* Large system text pushes "Bukas na lang" to its own line instead of squeezing the entry. */}
              <View style={[styles.entry, { flexBasis: 170 * fontScale }]}>
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: item.done }}
                  accessibilityLabel={item.text}
                  onPress={() => onToggle(item.id)}
                  style={({ pressed }) => [styles.check, pressed && styles.pressed]}
                >
                  <View style={[styles.box, { borderColor: ink }]}>
                    {item.done && <Icon name="check" size={18} color={ink} strokeWidth={3} />}
                  </View>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t.edit(item.text)}
                  onPress={() => setEditing(item)}
                  style={({ pressed }) => [styles.text, pressed && styles.pressed]}
                >
                  {item.done ? <StruckText text={item.text} /> : <AppText variant="entry" style={{ color: ink }}>{item.text}</AppText>}
                </Pressable>
              </View>
              {!item.done && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t.tomorrowLabel(item.text)}
                  onPress={() => (tomorrow.length < BIG3_MAX ? move(item.id) : setMovingId(item.id))}
                  style={({ pressed }) => [styles.later, pressed && styles.pressed]}
                >
                  <AppText variant="control" style={styles.laterText}>{t.tomorrow}</AppText>
                </Pressable>
              )}
            </View>
            <WovenEdge width={24} cell={12} />
          </View>
        );
      })}

      {items.length < BIG3_MAX && (
        <Pressable accessibilityRole="button" accessibilityLabel={t.big3AddLabel} onPress={() => setEditing('new')} style={({ pressed }) => [styles.add, pressed && styles.pressed]}>
          <Icon name="plus" size={22} />
          <AppText variant="control">{t.big3Add}</AppText>
        </Pressable>
      )}

      {editing && (
        <EntrySheet
          title={t.big3}
          text={editing === 'new' ? '' : editing.text}
          placeholder={t.big3Hint}
          onSave={(text) => onSave(text, editing === 'new' ? undefined : editing)}
          onDelete={() => editing !== 'new' && onRemove(editing.id)}
          onClose={() => setEditing(null)}
        />
      )}

      <BottomSheet title={t.tomorrowFull} visible={movingId !== null} onClose={() => setMovingId(null)} closeLabel={t.cancel}>
        <AppText>{t.tomorrowFullBody}</AppText>
        {tomorrow.map((other) => (
          <Pressable
            key={other.id}
            accessibilityRole="button"
            accessibilityLabel={t.swapLabel(other.text)}
            onPress={() => movingId && move(movingId, other.id)}
            style={({ pressed }) => [styles.choice, pressed && styles.pressed]}
          >
            <AppText variant="entry">{other.text}</AppText>
          </Pressable>
        ))}
      </BottomSheet>
    </View>
  );
}

/** Text with a hairline through each line. The built-in strikethrough is too heavy to read past. */
function StruckText({ text }: { text: string }) {
  const [lines, setLines] = useState<{ x: number; y: number; width: number; height: number }[]>([]);
  return (
    <View>
      <AppText
        variant="entry"
        onTextLayout={(e) => setLines(e.nativeEvent.lines)}
        // Web has no line metrics, so it uses the browser's own line.
        style={Platform.OS === 'web' && styles.webStrike}
      >
        {text}
      </AppText>
      {lines.map((line, i) => (
        <View key={i} style={[styles.strike, { left: line.x, width: line.width, top: line.y + line.height * 0.54 }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  strip: { flexDirection: 'row', minHeight: 64, borderTopWidth: 2, borderBottomWidth: 2, borderTopColor: colors.sheen, borderBottomColor: colors.shade },
  content: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end' },
  entry: { flexGrow: 1, flexShrink: 1, minHeight: 60, flexDirection: 'row' },
  check: { width: TAP, alignItems: 'center', justifyContent: 'center' },
  box: { width: 24, height: 24, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, justifyContent: 'center', paddingRight: spacing.xs, paddingVertical: spacing.sm },
  add: { minHeight: TAP, flexDirection: 'row', alignItems: 'center', gap: spacing.ms, paddingHorizontal: 13, borderBottomWidth: 1, borderColor: colors.line },
  later: { minHeight: TAP, justifyContent: 'center', paddingLeft: spacing.sm, paddingRight: spacing.ms },
  laterText: { color: colors.onDye, textDecorationLine: 'underline' },
  strike: { position: 'absolute', height: 1, backgroundColor: colors.talong, opacity: 0.6 },
  webStrike: { textDecorationLine: 'line-through' },
  choice: { minHeight: 56, justifyContent: 'center', paddingVertical: spacing.sm, borderBottomWidth: 1, borderColor: colors.line },
  pressed: { opacity: 0.7 },
});

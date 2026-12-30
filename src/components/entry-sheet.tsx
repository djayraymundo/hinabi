import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { t } from '@/i18n';
import { colors, spacing, TAP, type } from '@/theme';

import { AppText } from './app-text';
import { BottomSheet } from './bottom-sheet';

type Props = {
  title: string;
  /** Text already on the page. Empty means a new entry, so there is nothing to delete. */
  text: string;
  placeholder: string;
  /** Returning false means it could not be saved, which keeps the sheet and the text open. */
  onSave: (text: string) => boolean | void;
  onDelete: () => void;
  onClose: () => void;
};

/** Writes one entry. Mount it only while editing, so it always starts from the current text. */
export function EntrySheet({ title, text, placeholder, onSave, onDelete, onClose }: Props) {
  const [draft, setDraft] = useState(text);
  const ready = draft.trim() !== '';
  const save = () => {
    if (ready && onSave(draft.trim()) === false) return;
    onClose();
  };
  return (
    <BottomSheet title={title} visible onClose={onClose} closeLabel={t.cancel}>
      <TextInput
        autoFocus
        // Wraps long text, while the return key still saves.
        multiline
        submitBehavior="blurAndSubmit"
        returnKeyType="done"
        value={draft}
        onChangeText={setDraft}
        onSubmitEditing={save}
        accessibilityLabel={title}
        placeholder={placeholder}
        placeholderTextColor={colors.hint}
        selectionColor={colors.magenta}
        style={styles.input}
      />
      <SheetActions ready={ready} onSave={save} onDelete={text === '' ? undefined : () => { onDelete(); onClose(); }} />
    </BottomSheet>
  );
}

/** Save, plus delete when there is something to delete. */
export function SheetActions({ ready, onSave, onDelete }: { ready: boolean; onSave: () => void; onDelete?: () => void }) {
  return (
    <View style={styles.actions}>
      {onDelete && (
        <Pressable accessibilityRole="button" onPress={onDelete} style={({ pressed }) => [styles.button, pressed && styles.dim]}>
          <AppText variant="control" style={styles.delete}>{t.remove}</AppText>
        </Pressable>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !ready }}
        disabled={!ready}
        onPress={onSave}
        style={({ pressed }) => [styles.button, styles.save, (pressed || !ready) && styles.dim]}
      >
        <AppText variant="control" style={{ color: colors.onTalong }}>{t.save}</AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  input: { ...type.entry, minHeight: TAP, paddingVertical: spacing.ms, borderBottomWidth: 1.5, borderColor: colors.talong },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm, marginTop: spacing.md },
  button: { minHeight: TAP, minWidth: TAP, justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing.md },
  save: { marginLeft: 'auto', backgroundColor: colors.talong, borderRadius: TAP / 2, paddingHorizontal: spacing.lg },
  delete: { color: colors.magenta, textDecorationLine: 'underline' },
  dim: { opacity: 0.5 },
});

import * as Clipboard from 'expo-clipboard';
import { useRef, useState, type ComponentRef } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { BottomSheet } from '@/components/bottom-sheet';
import { CheckBox } from '@/components/check-box';
import { SheetActions } from '@/components/entry-sheet';
import { Icon } from '@/components/icon';
import { messengerList } from '@/domain/messenger';
import type { PalengkeItem } from '@/domain/palengke';
import { Field } from '@/features/bills/bill-sheet';
import type { Notify } from '@/features/lists/lists-screen';
import { t } from '@/i18n';
import { colors, spacing, TAP, type } from '@/theme';

import type { usePalengke } from './use-palengke';

type Props = { list: ReturnType<typeof usePalengke>; notify: Notify };

export function Palengke({ list: { items, add, edit, toggle, remove, restore }, notify }: Props) {
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [editing, setEditing] = useState<PalengkeItem | null>(null);
  const nameInput = useRef<ComponentRef<typeof TextInput>>(null);
  const bought = items.filter((i) => i.checked);
  const nothingToCopy = bought.length === items.length;

  const submit = () => {
    if (name.trim() !== '') {
      add(name.trim(), quantity.trim());
      setName('');
      setQuantity('');
    }
    nameInput.current?.focus();
  };
  const copy = async () => {
    const copied = await Clipboard.setStringAsync(messengerList(t.messengerTitle, items)).catch(() => false);
    notify(copied ? t.copied : t.copyFailed);
  };
  const clearBought = () => {
    remove(bought);
    notify(t.boughtCleared(bought.length), () => restore(bought));
  };

  // "submit" keeps the keyboard open for the next item.
  const input = { onSubmitEditing: submit, submitBehavior: 'submit', returnKeyType: 'next', placeholderTextColor: colors.hint, selectionColor: colors.magenta } as const;
  return (
    <View style={styles.fill}>
      {/* Outside the scroll, so it stays in reach while the list grows. */}
      <View style={styles.quickAdd}>
        <TextInput ref={nameInput} {...input} value={name} onChangeText={setName} accessibilityLabel={t.item} placeholder={t.itemHint} style={[styles.input, styles.fill]} />
        <TextInput {...input} value={quantity} onChangeText={setQuantity} accessibilityLabel={t.quantity} placeholder={t.quantityHint} style={[styles.input, styles.quantity]} />
        <Pressable accessibilityRole="button" accessibilityLabel={t.addItem} onPress={submit} style={({ pressed }) => [styles.add, pressed && styles.dim]}>
          <Icon name="plus" />
        </Pressable>
      </View>

      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.page}>
        {items.length === 0 && <AppText variant="empty" style={styles.note}>{t.palengkeEmpty}</AppText>}
        {items.map((item) => (
          <View key={item.id} style={styles.row}>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: item.checked }}
              accessibilityLabel={item.name}
              onPress={() => toggle(item.id)}
              style={({ pressed }) => [styles.check, pressed && styles.dim]}
            >
              <CheckBox checked={item.checked} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t.edit([item.name, item.quantity].filter(Boolean).join(', '))}
              onPress={() => setEditing(item)}
              style={({ pressed }) => [styles.item, pressed && styles.dim]}
            >
              <AppText variant="entry" style={[styles.fill, item.checked && styles.bought]}>{item.name}</AppText>
              {item.quantity !== '' && <AppText style={styles.itemQuantity}>{item.quantity}</AppText>}
            </Pressable>
          </View>
        ))}

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: nothingToCopy }}
            disabled={nothingToCopy}
            onPress={copy}
            style={({ pressed }) => [styles.copy, (pressed || nothingToCopy) && styles.dim]}
          >
            <AppText variant="control" style={styles.copyText}>{t.copyToMessenger}</AppText>
          </Pressable>
          {bought.length > 0 && (
            <Pressable accessibilityRole="button" onPress={clearBought} style={({ pressed }) => [styles.clear, pressed && styles.dim]}>
              <AppText variant="control" style={styles.clearText}>{t.clearBought}</AppText>
            </Pressable>
          )}
        </View>
        <AppText variant="note" style={styles.note}>{t.sampleNote}</AppText>
      </ScrollView>
      {editing && (
        <ItemSheet
          item={editing}
          onSave={edit}
          onDelete={() => {
            remove([editing]);
            notify(t.itemRemoved(editing.name), () => restore([editing]));
          }}
          onClose={() => setEditing(null)}
        />
      )}
    </View>
  );
}

type SheetProps = { item: PalengkeItem; onSave: (item: PalengkeItem) => void; onDelete: () => void; onClose: () => void };

/** Mount it only while open, so it always starts from the current item. */
function ItemSheet({ item, onSave, onDelete, onClose }: SheetProps) {
  const [name, setName] = useState(item.name);
  const [quantity, setQuantity] = useState(item.quantity);
  const save = () => {
    onSave({ ...item, name: name.trim(), quantity: quantity.trim() });
    onClose();
  };
  return (
    <BottomSheet title={t.editItem} visible onClose={onClose} closeLabel={t.cancel}>
      <Field label={t.item} value={name} onChangeText={setName} placeholder={t.itemHint} />
      <Field label={t.quantity} value={quantity} onChangeText={setQuantity} placeholder={t.quantityHint} />
      <SheetActions ready={name.trim() !== ''} onSave={save} onDelete={() => { onDelete(); onClose(); }} />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  quickAdd: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm, paddingHorizontal: spacing.ml, paddingVertical: spacing.sm },
  input: { ...type.entry, minHeight: TAP, paddingVertical: spacing.sm, borderBottomWidth: 1.5, borderColor: colors.talong },
  quantity: { width: 88 },
  add: { width: TAP, height: TAP, alignItems: 'center', justifyContent: 'center' },
  // Room at the end for the notice bar.
  page: { paddingHorizontal: spacing.ml, paddingBottom: 96 },
  row: { flexDirection: 'row', borderBottomWidth: 1, borderColor: colors.line },
  check: { width: TAP, minHeight: 56, alignItems: 'center', justifyContent: 'center' },
  item: { flex: 1, minHeight: 56, flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm },
  bought: { color: colors.hint },
  itemQuantity: { maxWidth: '40%', marginLeft: spacing.sm },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm, marginTop: spacing.lg },
  copy: { minHeight: TAP, justifyContent: 'center', paddingHorizontal: spacing.lg, borderRadius: TAP / 2, backgroundColor: colors.talong },
  copyText: { color: colors.onTalong },
  clear: { minHeight: TAP, justifyContent: 'center', paddingHorizontal: spacing.md },
  clearText: { textDecorationLine: 'underline' },
  note: { marginTop: spacing.lg },
  dim: { opacity: 0.5 },
});

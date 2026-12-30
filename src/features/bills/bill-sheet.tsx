import { useState } from 'react';
import { StyleSheet, Switch, TextInput, View, type TextInputProps } from 'react-native';

import { AppText } from '@/components/app-text';
import { BottomSheet } from '@/components/bottom-sheet';
import { SheetActions } from '@/components/entry-sheet';
import { dueDateIn, firstPeriodFor, type Bill, type BillDraft, type Period } from '@/domain/bills';
import type { PlannerDate } from '@/domain/dates';
import { formatPeso, parsePeso } from '@/domain/money';
import { t } from '@/i18n';
import { colors, spacing, TAP, type } from '@/theme';

type Props = {
  today: PlannerDate;
  /** The bill and the month that was tapped. Leave out for a new bill. */
  editing?: { bill: Bill; period: Period };
  /** Returns false if it could not be saved, which keeps the sheet open. */
  onSave: (draft: BillDraft) => boolean;
  onDelete: () => void;
  onClose: () => void;
};

/** Mount it only while open, so it always starts from the current bill. */
export function BillSheet({ today, editing, onSave, onDelete, onClose }: Props) {
  const bill = editing?.bill;
  const [name, setName] = useState(bill?.name ?? '');
  const [day, setDay] = useState(bill ? String(bill.dueDay) : '');
  const [amount, setAmount] = useState(bill && bill.amountCentavos !== null ? formatPeso(bill.amountCentavos).slice(1) : '');
  const [monthly, setMonthly] = useState(bill ? bill.lastPeriod === null : true);

  const dueDay = /^\d{1,2}$/.test(day) && Number(day) >= 1 && Number(day) <= 31 ? Number(day) : null;
  const amountCentavos = parsePeso(amount);
  const ready = name.trim() !== '' && dueDay !== null && amountCentavos !== undefined;
  const save = () => {
    if (dueDay === null || amountCentavos === undefined) return;
    if (onSave({ name: name.trim(), dueDay, amountCentavos, monthly })) onClose();
  };

  return (
    <BottomSheet title={editing ? t.editBill : t.addBill} visible onClose={onClose} closeLabel={t.cancel}>
      <Field label={t.billName} value={name} onChangeText={setName} placeholder={t.billNameHint} autoFocus={!editing} />
      <Field label={t.dueDay} value={day} onChangeText={setDay} keyboardType="number-pad" maxLength={2} />
      {/* The exact date, so short months and a start next month are never a surprise. */}
      {dueDay !== null && <AppText variant="note">{t.dueOn(dueDateIn(editing?.period ?? firstPeriodFor(today, dueDay), dueDay))}</AppText>}
      <Field label={t.amount} value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder={t.amountHint} />
      {amountCentavos === undefined && <AppText accessibilityLiveRegion="polite">{t.amountWrong}</AppText>}
      <View style={styles.monthly}>
        <AppText style={styles.fill}>{t.monthly}</AppText>
        <Switch
          accessibilityLabel={t.monthly}
          value={monthly}
          onValueChange={setMonthly}
          trackColor={{ true: colors.dahon, false: colors.line }}
          thumbColor={colors.onDye}
        />
      </View>
      <SheetActions ready={ready} onSave={save} onDelete={editing && (() => { onDelete(); onClose(); })} />
    </BottomSheet>
  );
}

/** A labelled text field for a sheet. */
export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={styles.field}>
      <AppText variant="control">{label}</AppText>
      <TextInput accessibilityLabel={label} placeholderTextColor={colors.hint} selectionColor={colors.magenta} style={styles.input} {...props} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  field: { marginTop: spacing.ms },
  input: { ...type.entry, minHeight: TAP, paddingVertical: spacing.sm, borderBottomWidth: 1.5, borderColor: colors.talong },
  monthly: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: spacing.ms, marginTop: spacing.sm },
});

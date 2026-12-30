import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { CheckBox } from '@/components/check-box';
import { Icon } from '@/components/icon';
import { billsBeforePayday, nextPeriod, periodOf, recentlyPaid, unpaidBills, type Bill, type BillDue, type Period } from '@/domain/bills';
import { formatPeso } from '@/domain/money';
import { nextPayday } from '@/domain/payday';
import type { Notify } from '@/features/lists/lists-screen';
import { useProfile } from '@/features/settings/use-profile';
import { useToday } from '@/features/today/use-today';
import { t } from '@/i18n';
import { colors, spacing, TAP } from '@/theme';

import { BillSheet } from './bill-sheet';
import { useBills } from './use-bills';

export function Bayarin({ notify }: { notify: Notify }) {
  const router = useRouter();
  const today = useToday();
  const { profile } = useProfile();
  const { bills, payments, add, edit, remove, restore, pay, unpay } = useBills();
  const [open, setOpen] = useState<'new' | { bill: Bill; period: Period } | null>(null);
  const editing = open === 'new' || open === null ? undefined : open;

  const payday = nextPayday(today, profile.payday, profile.movePayday);
  // Without a payday, everything due up to the end of this month counts as current.
  const unpaid = unpaidBills(bills, payments, payday ?? `${nextPeriod(periodOf(today))}-01`);
  const paid = recentlyPaid(bills, payments, today);
  const groups = payday
    ? [
        { title: t.beforePayday, items: unpaid.filter((b) => b.dueDate < payday) },
        { title: t.afterPayday, items: unpaid.filter((b) => b.dueDate >= payday) },
      ]
    : [...new Set(unpaid.map((b) => b.period))].map((period) => ({ title: t.monthName(period), items: unpaid.filter((b) => b.period === period) }));
  const summary = payday && billsBeforePayday(bills, payments, payday);

  const markPaid = (due: BillDue) => {
    pay(due, today);
    notify(t.billPaid(due.name), () => unpay(due));
  };
  const openBill = (due: BillDue) => {
    const bill = bills.find((b) => b.id === due.billId);
    if (bill) setOpen({ bill, period: due.period });
  };

  return (
    <ScrollView contentContainerStyle={styles.page}>
      {summary ? (
        <View style={styles.summary} accessible>
          <AppText variant="bodyBold">{t.beforePayday}</AppText>
          <AppText variant="date">{t.billsTotal(summary)}</AppText>
          {summary.billCount > 0 && <AppText>{t.billsCount(summary)}</AppText>}
          <AppText variant="note">{t.nextPayday(payday)}</AppText>
        </View>
      ) : (
        <View style={styles.summary}>
          <Pressable accessibilityRole="button" onPress={() => router.push('/settings')} style={({ pressed }) => [styles.setPayday, pressed && styles.pressed]}>
            <AppText variant="bodyBold" style={styles.fill}>{t.setPayday}</AppText>
            <Icon name="right" size={20} />
          </Pressable>
          <AppText variant="note">{t.noPayday}</AppText>
        </View>
      )}

      <Pressable accessibilityRole="button" onPress={() => setOpen('new')} style={({ pressed }) => [styles.add, pressed && styles.pressed]}>
        <Icon name="plus" size={22} />
        <AppText variant="control">{t.addBill}</AppText>
      </Pressable>

      {unpaid.length === 0 && paid.length === 0 && <AppText variant="empty" style={styles.heading}>{t.billsEmpty}</AppText>}
      {groups.map(({ title, items }) => items.length > 0 && (
        <View key={title}>
          <AppText variant="heading" accessibilityRole="header" style={styles.heading}>{title}</AppText>
          {items.map((due) => (
            <BillRow key={`${due.billId} ${due.period}`} due={due} overdue={due.dueDate < today} onToggle={() => markPaid(due)} onEdit={() => openBill(due)} />
          ))}
        </View>
      ))}
      {paid.length > 0 && (
        <View>
          <AppText variant="heading" accessibilityRole="header" style={styles.heading}>{t.paid}</AppText>
          {/* A record of what was paid, so it is not editable. Untick it to change the bill. */}
          {paid.map((due) => <BillRow key={`${due.billId} ${due.period}`} due={due} paid onToggle={() => unpay(due)} />)}
        </View>
      )}
      <AppText variant="note" style={styles.heading}>{t.sampleNote}</AppText>

      {open && (
        <BillSheet
          today={today}
          editing={editing}
          onSave={(draft) => (editing ? edit(editing.bill.id, draft, editing.period) : add(draft, today))}
          onDelete={() => {
            if (!editing) return;
            remove(editing.bill.id);
            notify(t.billRemoved(editing.bill.name), () => restore(editing.bill));
          }}
          onClose={() => setOpen(null)}
        />
      )}
    </ScrollView>
  );
}

type RowProps = { due: BillDue; paid?: boolean; overdue?: boolean; onToggle: () => void; onEdit?: () => void };

function BillRow({ due, paid = false, overdue = false, onToggle, onEdit }: RowProps) {
  const { fontScale } = useWindowDimensions();
  const amount = due.amountCentavos === null ? t.noAmount : formatPeso(due.amountCentavos);
  const details = [due.name, overdue && t.overdue, t.date(due.dueDate), amount].filter(Boolean).join(', ');
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: paid }}
        accessibilityLabel={`${t.paid}: ${due.name}, ${t.fullDate(due.dueDate)}`}
        onPress={onToggle}
        style={({ pressed }) => [styles.check, pressed && styles.pressed]}
      >
        <CheckBox checked={paid} />
      </Pressable>
      <Pressable
        accessibilityRole={onEdit ? 'button' : 'text'}
        accessibilityLabel={onEdit ? t.edit(details) : details}
        disabled={!onEdit}
        onPress={onEdit}
        style={({ pressed }) => [styles.bill, pressed && styles.pressed]}
      >
        {/* Large system text pushes the amount to its own line. */}
        <View style={[styles.text, { flexBasis: 150 * fontScale }]}>
          <AppText variant="entry">{due.name}</AppText>
          {overdue && <AppText variant="bodyBold" style={styles.overdue}>{t.overdue}</AppText>}
          <AppText variant="note">{t.date(due.dueDate)}</AppText>
        </View>
        <AppText variant={due.amountCentavos === null ? 'note' : 'bodyBold'}>{amount}</AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  // Room at the end for the notice bar.
  page: { paddingHorizontal: spacing.ml, paddingBottom: 96 },
  summary: { paddingVertical: spacing.md },
  setPayday: { minHeight: TAP, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  add: { minHeight: TAP, flexDirection: 'row', alignItems: 'center', gap: spacing.ms, paddingHorizontal: 13, borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.line },
  heading: { marginTop: spacing.lg },
  row: { flexDirection: 'row', borderBottomWidth: 1, borderColor: colors.line },
  check: { width: TAP, minHeight: 64, alignItems: 'center', justifyContent: 'center' },
  bill: { flex: 1, minHeight: 64, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: spacing.sm, paddingVertical: spacing.sm },
  text: { flexGrow: 1, flexShrink: 1 },
  overdue: { color: colors.magenta },
  pressed: { opacity: 0.6 },
});

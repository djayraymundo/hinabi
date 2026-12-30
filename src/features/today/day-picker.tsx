import { DateTimePicker } from '@expo/ui/community/datetime-picker';
import { Platform } from 'react-native';

import { BottomSheet } from '@/components/bottom-sheet';
import { fromLocalDate, toLocalDate, type PlannerDate } from '@/domain/dates';
import { t } from '@/i18n';
import { colors } from '@/theme';

type Props = { date: PlannerDate; visible: boolean; onClose: () => void; onPick: (date: PlannerDate) => void };

/** The system calendar: a dialog on Android, inline inside a sheet on iOS. */
export function DayPicker({ date, visible, onClose, onPick }: Props) {
  if (!visible) return null;
  const picker = (
    <DateTimePicker
      value={toLocalDate(date)}
      mode="date"
      display={Platform.OS === 'ios' ? 'inline' : 'default'}
      themeVariant="light"
      accentColor={colors.magenta}
      positiveButton={{ label: t.pickDateConfirm }}
      negativeButton={{ label: t.cancel }}
      onValueChange={(_, picked) => {
        onPick(fromLocalDate(picked));
        onClose();
      }}
      onDismiss={onClose}
    />
  );
  if (Platform.OS === 'android') return picker;
  return (
    <BottomSheet title={t.pickDate} visible onClose={onClose}>
      {picker}
    </BottomSheet>
  );
}

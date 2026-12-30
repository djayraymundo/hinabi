import { StyleSheet, View } from 'react-native';

import { colors } from '@/theme';

import { Icon } from './icon';

/** Only the drawing. The pressable around it carries the role, state, and label. */
export function CheckBox({ checked, color = colors.talong }: { checked: boolean; color?: string }) {
  return (
    <View style={[styles.box, { borderColor: color }]}>
      {checked && <Icon name="check" size={18} color={color} strokeWidth={3} />}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: 24, height: 24, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});

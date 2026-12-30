import { useEffect, useState } from 'react';
import { AccessibilityInfo, BackHandler, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { CoverWeave, StrawPaper, WovenBand } from '@/components/woven';
import type { PaydayDays } from '@/domain/payday';
import { PaydayPicker } from '@/features/settings/payday-picker';
import { t } from '@/i18n';
import { colors, spacing, TAP, type } from '@/theme';

import { NamePlate } from './cover';

type Step = 'cover' | 'name' | 'payday';
const titles = { cover: t.welcomeLine, name: t.askName, payday: t.askPayday };

/** First use only. Nothing is saved until the last screen. */
export function Welcome({ onDone }: { onDone: (answers: { name: string; payday: PaydayDays }) => void }) {
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState<Step>('cover');
  const [name, setName] = useState('');
  const [payday, setPayday] = useState<PaydayDays>([]);

  const goTo = (next: Step) => {
    setStep(next);
    AccessibilityInfo.announceForAccessibility(titles[next]);
  };
  const previous = step === 'payday' ? 'name' : 'cover';

  // Android back does the same as the back button.
  useEffect(() => {
    if (step === 'cover') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      goTo(previous);
      return true;
    });
    return () => sub.remove();
  }, [step, previous]);

  const bottom = { paddingBottom: insets.bottom + spacing.md };

  if (step === 'cover') {
    return (
      <View style={styles.screen}>
        <CoverWeave />
        <View style={[styles.plate, { paddingTop: insets.top }]}>
          <NamePlate name="" />
        </View>
        <View style={[styles.panel, bottom]}>
          <AppText variant="heading" style={styles.line}>{t.welcomeLine}</AppText>
          <Button label={t.start} onPress={() => goTo('name')} />
        </View>
      </View>
    );
  }

  const finish = (days: PaydayDays) => onDone({ name: name.trim(), payday: days });
  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.screen, { paddingTop: insets.top }]}>
      <StrawPaper />
      <WovenBand />
      <Pressable accessibilityRole="button" onPress={() => goTo(previous)} style={({ pressed }) => [styles.back, pressed && styles.dim]}>
        <AppText variant="control" style={styles.link}>{t.back}</AppText>
      </Pressable>
      <ScrollView key={step} style={styles.fill} contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <AppText variant="date" accessibilityRole="header">{titles[step]}</AppText>
        {step === 'name' ? (
          <>
            <AppText variant="note">{t.askNameNote}</AppText>
            <TextInput
              value={name}
              onChangeText={setName}
              onSubmitEditing={() => goTo('payday')}
              returnKeyType="next"
              autoComplete="given-name"
              accessibilityLabel={t.name}
              placeholder={t.name}
              placeholderTextColor={colors.hint}
              selectionColor={colors.magenta}
              style={styles.input}
            />
          </>
        ) : (
          <PaydayPicker days={payday} onChange={setPayday} />
        )}
      </ScrollView>
      <View style={[styles.actions, bottom]}>
        {step === 'name' ? (
          <Button label={t.next} onPress={() => goTo('payday')} />
        ) : (
          <>
            <Button label={t.openPlanner} disabled={payday.length === 0} onPress={() => finish(payday)} />
            <Pressable accessibilityRole="button" onPress={() => finish([])} style={({ pressed }) => [styles.skip, pressed && styles.dim]}>
              <AppText variant="control" style={styles.link}>{t.skip}</AppText>
            </Pressable>
          </>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

function Button({ label, disabled = false, onPress }: { label: string; disabled?: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, (pressed || disabled) && styles.dim]}
    >
      <AppText variant="control" style={styles.onTalong}>{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  screen: { ...StyleSheet.absoluteFill, backgroundColor: colors.straw, overflow: 'hidden' },
  plate: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  panel: { backgroundColor: colors.straw, borderTopWidth: 1, borderColor: colors.line, paddingHorizontal: spacing.ml, paddingTop: spacing.lg, gap: spacing.md },
  line: { textAlign: 'center' },
  back: { minHeight: TAP, minWidth: TAP, justifyContent: 'center', alignSelf: 'flex-start', paddingHorizontal: spacing.ml },
  body: { paddingHorizontal: spacing.ml, paddingBottom: spacing.lg, gap: spacing.sm },
  input: { ...type.entry, minHeight: 56, borderBottomWidth: 1.5, borderColor: colors.talong },
  actions: { paddingHorizontal: spacing.ml, paddingTop: spacing.sm, gap: spacing.xs },
  button: { minHeight: 52, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.talong, borderRadius: 26, paddingHorizontal: spacing.lg },
  skip: { minHeight: TAP, justifyContent: 'center', alignItems: 'center' },
  link: { textDecorationLine: 'underline' },
  onTalong: { color: colors.onTalong },
  dim: { opacity: 0.5 },
});

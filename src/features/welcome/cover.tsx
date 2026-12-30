import { useEffect } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { AppText } from '@/components/app-text';
import { CoverWeave } from '@/components/woven';
import { t } from '@/i18n';
import { colors, spacing } from '@/theme';

// Together under one second.
const HOLD_MS = 350;
const OPEN_MS = 550;

/** The closed planner. Swings open from its left edge, or fades with reduced motion. */
export function Cover({ name, onOpened }: { name: string; onOpened: () => void }) {
  const { width } = useWindowDimensions();
  const reducedMotion = useReducedMotion();
  const open = useSharedValue(0);

  useEffect(() => {
    // The fade is the reduced-motion version, so the system setting must not skip it.
    const reduceMotion = ReduceMotion.Never;
    const timing = withTiming(1, { duration: OPEN_MS, easing: Easing.inOut(Easing.quad), reduceMotion }, (finished) => {
      if (finished) scheduleOnRN(onOpened);
    });
    open.set(withDelay(HOLD_MS, timing, reduceMotion));
    // Plays once. A new onOpened must not restart it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const style = useAnimatedStyle(() =>
    reducedMotion
      ? { opacity: 1 - open.get() }
      : { transform: [{ perspective: width * 3 }, { rotateY: `${-90 * open.get()}deg` }] },
  );

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.hinge, style]}>
      <Pressable accessibilityRole="button" accessibilityLabel={t.openPlanner} onPress={onOpened} style={styles.cover}>
        <CoverWeave />
        <NamePlate name={name} />
      </Pressable>
    </Animated.View>
  );
}

export function NamePlate({ name }: { name: string }) {
  return (
    <View style={styles.plate}>
      <AppText variant="date" style={styles.title} numberOfLines={1} adjustsFontSizeToFit>{t.appName}</AppText>
      {name !== '' && <AppText variant="entry" style={styles.center} numberOfLines={2}>{t.plannerOf(name)}</AppText>}
    </View>
  );
}

const styles = StyleSheet.create({
  hinge: { transformOrigin: 'left center' },
  cover: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.fiberLight, overflow: 'hidden' },
  plate: { minWidth: '62%', maxWidth: '84%', paddingHorizontal: spacing.lg, paddingVertical: spacing.ml, backgroundColor: colors.straw, borderWidth: 1, borderColor: colors.line, boxShadow: '0 3px 8px rgba(59, 31, 58, 0.35)' },
  title: { fontSize: 44, lineHeight: 56, textAlign: 'center' },
  center: { textAlign: 'center' },
});

import { createBaseTabProps, createStandardRouterNavigator, TabRouter, type NavigatorContentProps } from 'expo-router';
import { useEffect } from 'react';
import { Keyboard, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { t } from '@/i18n';
import { colors, fonts } from '@/theme';

import { AppText } from './app-text';
import { Icon } from './icon';
import { useSwipeLocked } from './swipe-lock';
import { PageSlot, usePager } from './swipe-pager';

/** In tab bar order, which is also the swipe order. */
export const TABS = [
  { route: 'index', icon: 'today', title: t.tabs.today },
  { route: 'week', icon: 'week', title: t.tabs.week },
  { route: 'month', icon: 'month', title: t.tabs.month },
  { route: 'lists', icon: 'lists', title: t.tabs.lists },
] as const;

type ContentProps = NavigatorContentProps<object, Record<string, never>, object, ReturnType<typeof createBaseTabProps>>;

function TabPages({ state, descriptors, actions, preload }: ContentProps) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const locked = useSwipeLocked();

  const routeOf = (name: string) => state.routes.find((r) => r.name === name);
  const index = Math.max(0, TABS.findIndex((tab) => tab.route === state.routes[state.index]?.name));
  const goTo = (next: number) => {
    Keyboard.dismiss();
    const { route } = TABS[next];
    // Keeps the params, such as the open list in Lists.
    actions.navigate(route, routeOf(route)?.params);
  };

  // Tabs not opened yet load one at a time while the app is idle, so a swipe never shows an empty page.
  const missing = TABS.find((tab) => !routeOf(tab.route))?.route;
  useEffect(() => {
    if (!missing) return;
    const idle = requestIdleCallback(() => preload(missing));
    return () => cancelIdleCallback(idle);
  }, [missing, preload]);

  const { row, swipe } = usePager({ index, size: width, last: TABS.length - 1, enabled: !locked, onTurn: (by) => goTo(index + by) });

  return (
    <View style={styles.screen}>
      <GestureDetector gesture={swipe}>
        <View style={styles.pages} collapsable={false}>
          {TABS.map((tab, i) => {
            const route = routeOf(tab.route);
            return (
              <PageSlot key={tab.route} row={row} at={i * width} current={i === index}>
                {route && descriptors[route.key].render()}
              </PageSlot>
            );
          })}
        </View>
      </GestureDetector>
      <View accessibilityRole="tablist" style={[styles.bar, { paddingBottom: insets.bottom }]}>
        {TABS.map(({ route, icon, title }, i) => {
          const color = i === index ? colors.onDye : colors.onTalong;
          return (
            <Pressable key={route} accessibilityRole="tab" accessibilityLabel={title} accessibilityState={{ selected: i === index }} onPress={() => i !== index && goTo(i)} style={[styles.tab, i === index && styles.tabOn]}>
              <Icon name={icon} size={22} color={color} />
              <AppText numberOfLines={1} maxFontSizeMultiplier={1.4} style={[styles.label, { color }]}>{title}</AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/** The four tabs side by side. A swipe left or right, or the tab bar, moves between them. */
export const SwipeTabs = createStandardRouterNavigator(TabPages, TabRouter, { createProps: createBaseTabProps });

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.straw },
  pages: { flex: 1, overflow: 'hidden' },
  bar: { flexDirection: 'row', backgroundColor: colors.talong },
  tab: { flex: 1, height: 64, alignItems: 'center', justifyContent: 'center', gap: 2 },
  tabOn: { backgroundColor: colors.magenta },
  label: { fontFamily: fonts.plainMedium, fontSize: 15, lineHeight: 20 },
});

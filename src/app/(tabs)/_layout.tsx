import { Tabs } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { t } from '@/i18n';
import { colors, fonts } from '@/theme';

const tabs = [
  { route: 'index', icon: 'today', title: t.tabs.today },
  { route: 'week', icon: 'week', title: t.tabs.week },
  { route: 'month', icon: 'month', title: t.tabs.month },
  { route: 'lists', icon: 'lists', title: t.tabs.lists },
] as const;

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.straw },
        tabBarStyle: { backgroundColor: colors.talong, borderTopWidth: 0, height: 64 + insets.bottom },
        tabBarActiveBackgroundColor: colors.magenta,
        tabBarActiveTintColor: colors.onDye,
        tabBarInactiveTintColor: colors.onTalong,
        tabBarLabelPosition: 'below-icon',
        tabBarLabelStyle: { fontFamily: fonts.plainMedium, fontSize: 15, lineHeight: 20 },
      }}
    >
      {tabs.map(({ route, icon, title }) => (
        <Tabs.Screen key={route} name={route} options={{ title, tabBarIcon: ({ color }) => <Icon name={icon} size={22} color={String(color)} /> }} />
      ))}
    </Tabs>
  );
}

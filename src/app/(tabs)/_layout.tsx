import { SwipeLockProvider } from '@/components/swipe-lock';
import { SwipeTabs, TABS } from '@/components/swipe-tabs';

export default function TabsLayout() {
  return (
    <SwipeLockProvider>
      {/* Activity would hide the pages beside the open one, which a swipe has to show. */}
      <SwipeTabs activityEnabled={false}>
        {TABS.map(({ route }) => <SwipeTabs.Screen key={route} name={route} />)}
      </SwipeTabs>
    </SwipeLockProvider>
  );
}

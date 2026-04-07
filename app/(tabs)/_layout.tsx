import { Tabs } from 'expo-router';
import { CustomTabBar } from '@/components/layout/CustomTabBar';

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="challenge" />
      <Tabs.Screen name="done-log" />
      <Tabs.Screen name="garden" />
      <Tabs.Screen name="review" />
    </Tabs>
  );
}

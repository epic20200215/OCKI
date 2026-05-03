import { Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { OckiTabBar } from '@/components/ui/OckiTabBar';

export default function TabLayout() {
  const { t } = useTranslation();

  return (
    <Tabs
      tabBar={(props) => <OckiTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}>
      <Tabs.Screen name="index" options={{ title: t('tabs.home') }} />
      <Tabs.Screen name="growth" options={{ title: t('tabs.growth') }} />
      <Tabs.Screen name="activity" options={{ title: '活动' }} />
      <Tabs.Screen name="square" options={{ title: t('tabs.square') }} />
      <Tabs.Screen name="creation" options={{ title: '创作' }} />
      <Tabs.Screen name="tasks" options={{ href: null }} />
      <Tabs.Screen name="communications" options={{ href: null }} />
      <Tabs.Screen name="profile" options={{ href: null }} />
    </Tabs>
  );
}

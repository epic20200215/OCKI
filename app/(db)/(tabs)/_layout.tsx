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
      <Tabs.Screen name="square" options={{ title: t('tabs.square') }} />
      <Tabs.Screen name="tasks" options={{ title: t('tabs.tasks') }} />
      <Tabs.Screen
        name="communications"
        options={{ title: t('tabs.communications', { defaultValue: '通讯' }) }}
      />
      <Tabs.Screen name="profile" options={{ href: null, title: t('tabs.profile') }} />
    </Tabs>
  );
}

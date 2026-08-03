import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { colors } from '../../components/theme';
import { useAuthStore } from '../../stores/authStore';

function TabIcon({ emoji, color }: { emoji: string; color: string }) {
  return <Text style={{ fontSize: 22, color }}>{emoji}</Text>;
}

export default function TabsLayout() {
  const role = useAuthStore((s) => s.profile?.role);

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          headerTitle: 'vIbeT',
          tabBarIcon: ({ color }) => <TabIcon emoji={'\u{1F3E0}'} color={color} />,
        }}
      />
      <Tabs.Screen
        name="create"
        options={{
          title: 'Create',
          tabBarIcon: ({ color }) => <TabIcon emoji={'\u2795'} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => <TabIcon emoji={'\u{1F464}'} color={color} />,
        }}
      />
      <Tabs.Screen
        name="admin"
        options={{
          title: 'Admin',
          href: role === 'admin' ? undefined : null,
          tabBarIcon: ({ color }) => <TabIcon emoji={'\u{1F6E1}\uFE0F'} color={color} />,
        }}
      />
    </Tabs>
  );
}

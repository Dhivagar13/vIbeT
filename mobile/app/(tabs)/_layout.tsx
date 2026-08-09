import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Platform, StyleSheet } from 'react-native';
import { useAuthStore } from '../../stores/authStore';
import { useAppTheme } from '../../components/theme';

export default function TabsLayout() {
  const { colors, isDark } = useAppTheme();
  const role = useAuthStore((s) => s.profile?.role);

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textTertiary,
        tabBarHideOnKeyboard: true,
        tabBarStyle: [
          styles.tabBar,
          {
            backgroundColor: isDark ? colors.glassDark : colors.glassLight,
            borderTopColor: isDark ? colors.glassBorderDark : colors.glassBorderLight,
          },
        ],
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '500',
          marginTop: -2,
        },
        tabBarItemStyle: {
          flex: 1,
        },
        headerStyle: {
          backgroundColor: isDark ? colors.glassDark : colors.glassLight,
        },
        headerTintColor: colors.text,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          headerTitle: 'vIbeT',
          tabBarIcon: ({ color }) => <Ionicons name="home-outline" size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="learn"
        options={{
          title: 'Learn',
          tabBarIcon: ({ color }) => <Ionicons name="book-outline" size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="campus"
        options={{
          title: 'Campus',
          tabBarIcon: ({ color }) => <Ionicons name="map-outline" size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="create"
        options={{
          title: 'Create',
          tabBarIcon: ({ color }) => <Ionicons name="add-circle-outline" size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => <Ionicons name="person-outline" size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="admin"
        options={{
          title: 'Admin',
          href: role === 'admin' ? undefined : null,
          tabBarIcon: ({ color }) => <Ionicons name="shield-checkmark-outline" size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="staff"
        options={{
          title: 'Staff',
          href: role === 'faculty' ? undefined : null,
          tabBarIcon: ({ color }) => <Ionicons name="school-outline" size={20} color={color} />,
        }}
      />
      <Tabs.Screen name="ai-tutor" options={{ href: null }} />
      <Tabs.Screen name="discussions" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: 56,
    paddingTop: 4,
    paddingBottom: 4,
    borderTopWidth: 1,
    ...Platform.select({
      ios: {
        position: 'absolute',
      },
      default: {},
    }),
  },
});

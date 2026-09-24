import { Stack } from 'expo-router';
import { useAppTheme } from '../../../components/theme';

export default function AdminLayout() {
  const { colors } = useAppTheme();

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Admin Dashboard' }} />
      <Stack.Screen name="users" options={{ title: 'Users' }} />
      <Stack.Screen name="departments" options={{ title: 'Departments & Subjects' }} />
      <Stack.Screen name="content" options={{ title: 'Content Moderation' }} />
      <Stack.Screen name="announcements" options={{ title: 'Announcements' }} />
    </Stack>
  );
}

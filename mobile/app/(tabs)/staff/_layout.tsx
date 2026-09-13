import { Stack } from 'expo-router';
import { useAppTheme } from '../../../components/theme';

export default function StaffLayout() {
  const { colors } = useAppTheme();

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Staff & Create' }} />
      <Stack.Screen name="announcements" options={{ title: 'Announcements' }} />
      <Stack.Screen name="content" options={{ title: 'Notes & Papers' }} />
      <Stack.Screen name="quizzes" options={{ title: 'Quizzes' }} />
      <Stack.Screen name="doubts" options={{ title: 'Doubts' }} />
      <Stack.Screen name="marks" options={{ title: 'IAT Marks Entry' }} />
      <Stack.Screen name="grades" options={{ title: 'Grades' }} />
    </Stack>
  );
}

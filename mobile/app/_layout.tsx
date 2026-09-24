import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect } from 'react';
import * as Linking from 'expo-linking';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAuthStore } from '../stores/authStore';
import { useThemeStore } from '../stores/themeStore';
import { ThemeProvider, useAppTheme } from '../components/theme';
import { OfflineBanner } from '../components/OfflineBanner';
import { parseDeepLink } from './linking';

function AuthGate() {
  const user = useAuthStore((s) => s.user);
  const loading = useAuthStore((s) => s.loading);
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inOnboarding = (segments[0] as string) === 'onboarding';

    if (!user && !inAuthGroup && !inOnboarding) {
      router.replace('/(auth)/login');
    } else if (user && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [user, loading, segments, router]);

  return null;
}

function RootStack() {
  const { colors: themeColors } = useAppTheme();

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: themeColors.surface },
        headerTintColor: themeColors.text,
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="(auth)/login" options={{ headerShown: false }} />
      <Stack.Screen name="(auth)/signup" options={{ headerShown: false }} />
      <Stack.Screen name="(auth)/forgot-password" options={{ headerShown: false, title: 'Reset Password' }} />
      <Stack.Screen name="onboarding/index" options={{ headerShown: false }} />
      <Stack.Screen name="item/[id]" options={{ title: 'Details' }} />
      <Stack.Screen name="notifications/[id]" options={{ title: 'Notification' }} />
      <Stack.Screen name="academic/subjects" options={{ title: 'Subjects' }} />
      <Stack.Screen name="academic/notes/index" options={{ title: 'Notes' }} />
      <Stack.Screen name="academic/papers/index" options={{ title: 'Question Papers' }} />
      <Stack.Screen name="academic/notes/[id]" options={{ title: 'Note Detail' }} />
      <Stack.Screen name="academic/papers/[id]" options={{ title: 'Paper Detail' }} />
      <Stack.Screen name="academic/assignments/index" options={{ title: 'Assignments' }} />
      <Stack.Screen name="academic/assignments/[id]" options={{ title: 'Assignment Detail' }} />
      <Stack.Screen name="academic/calendar" options={{ title: 'Academic Calendar' }} />
      <Stack.Screen name="academic/lab/[id]" options={{ title: 'Lab Session' }} />
      <Stack.Screen name="quiz/[id]" options={{ title: 'Quiz', headerShown: false }} />
      <Stack.Screen
        name="profile/edit"
        options={{
          title: 'Edit Profile',
          presentation: 'modal',
          headerShown: true,
        }}
      />
      <Stack.Screen name="settings/index" options={{ title: 'Settings' }} />
      <Stack.Screen name="settings/notification-preferences" options={{ title: 'Notifications' }} />
      <Stack.Screen name="settings/privacy" options={{ title: 'Privacy' }} />
      <Stack.Screen name="settings/about" options={{ title: 'About' }} />
      <Stack.Screen name="placement/index" options={{ title: 'Placement' }} />
      <Stack.Screen name="placement/drives/index" options={{ title: 'Drives' }} />
      <Stack.Screen name="placement/drives/[id]" options={{ title: 'Drive Detail' }} />
      <Stack.Screen name="placement/my-applications" options={{ title: 'My Applications' }} />
      <Stack.Screen name="placement/companies/index" options={{ title: 'Companies' }} />
      <Stack.Screen name="placement/companies/[id]" options={{ title: 'Company Detail' }} />
      <Stack.Screen name="placement/analytics" options={{ title: 'Placement Analytics' }} />
      <Stack.Screen name="academic/timetable" options={{ title: 'Timetable' }} />
      <Stack.Screen name="skills/index" options={{ title: 'Skills' }} />
      <Stack.Screen name="skills/assessments/index" options={{ title: 'Assessments' }} />
      <Stack.Screen name="skills/assessments/[id]" options={{ title: 'Assessment', headerShown: false }} />
      <Stack.Screen name="skills/results/index" options={{ title: 'Results' }} />
      <Stack.Screen name="skills/results/[id]" options={{ title: 'Result Detail' }} />
      <Stack.Screen name="skills/learning-path" options={{ title: 'Learning Path' }} />
      <Stack.Screen name="skills/projects/index" options={{ title: 'Projects' }} />
      <Stack.Screen name="career/index" options={{ title: 'Career' }} />
      <Stack.Screen name="analytics/index" options={{ title: 'Analytics' }} />
      <Stack.Screen name="gamification/leaderboard" options={{ title: 'Leaderboard' }} />
      <Stack.Screen name="gamification/achievements" options={{ title: 'Achievements' }} />
      <Stack.Screen name="academic/analytics" options={{ title: 'Academic Analytics' }} />
      <Stack.Screen name="attendance/index" options={{ title: 'Attendance' }} />
      <Stack.Screen name="skills/projects/[id]" options={{ title: 'Project Detail' }} />
      <Stack.Screen name="career/resume-templates" options={{ title: 'Resume Templates' }} />
      <Stack.Screen name="career/interview" options={{ title: 'Interview Prep' }} />
      <Stack.Screen name="staff/assignments" options={{ title: 'Assignments Manage' }} />
      <Stack.Screen name="staff/notes" options={{ title: 'Notes Manage' }} />
      <Stack.Screen name="staff/students/index" options={{ title: 'Students' }} />
      <Stack.Screen name="staff/students/[id]" options={{ title: 'Student Detail' }} />
      <Stack.Screen name="staff/reports" options={{ title: 'Faculty Reports' }} />
      <Stack.Screen name="admin/roles" options={{ title: 'Role Management' }} />
      <Stack.Screen name="admin/settings" options={{ title: 'System Settings' }} />
      <Stack.Screen name="admin/reports" options={{ title: 'Admin Reports' }} />
      <Stack.Screen name="admin/users/[id]" options={{ title: 'User Detail' }} />
    </Stack>
  );
}

function DeepLinkHandler() {
  const router = useRouter();
  useEffect(() => {
    // Handle initial URL (cold start via vibet://)
    Linking.getInitialURL().then((url) => {
      if (!url) return;
      const parsed = parseDeepLink(url);
      if (parsed?.path) {
        // expo-router handles vibet:// prefix automatically; log for debugging
        // no manual navigation needed - file-based routing resolves it
      }
    });
    // Handle incoming links while app is open
    const sub = Linking.addEventListener('url', ({ url }) => {
      const parsed = parseDeepLink(url);
      if (!parsed) return;
      // Let expo-router handle navigation; we just ensure parsing succeeds
      // For key routes, explicitly push typed href to ensure correct stack
      const path = parsed.path.replace(/^\/+/, '');
      if (path.startsWith('quiz/') || path.startsWith('academic/notes/') || path.startsWith('placement/drives/')) {
        router.push(`/${path}` as never);
      }
    });
    return () => sub.remove();
  }, [router]);
  return null;
}

export default function RootLayout() {
  const loadSession = useAuthStore((s) => s.loadSession);
  const initTheme = useThemeStore((s) => s.initFromStorage);

  useEffect(() => {
    initTheme();
    loadSession();
  }, [initTheme, loadSession]);

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthGate />
        <DeepLinkHandler />
        <OfflineBanner />
        <RootStack />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

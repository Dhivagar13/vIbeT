import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect, createContext, useContext, type ReactNode } from 'react';
import { useColorScheme, StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAuthStore } from '../stores/authStore';
import { useThemeStore } from '../stores/themeStore';
import { colors as lightColors, dark as darkColors, type ThemeColors } from '../components/theme';
import { OfflineBanner } from '../components/OfflineBanner';

// ---- Theme Context ----
const ThemeContext = createContext<{ colors: ThemeColors; isDark: boolean }>({
  colors: lightColors,
  isDark: false,
});

export function useAppTheme() {
  return useContext(ThemeContext);
}

function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const preference = useThemeStore((s) => s.preference);

  const isDark =
    preference === 'dark' ||
    (preference === 'system' && systemScheme === 'dark');

  const colors = isDark ? darkColors : lightColors;

  return (
    <ThemeContext.Provider value={{ colors, isDark }}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={isDark ? '#020617' : '#F9FAFB'}
      />
      {children}
    </ThemeContext.Provider>
  );
}

// ---- Auth Gate ----
function AuthGate() {
  const user = useAuthStore((s) => s.user);
  const loading = useAuthStore((s) => s.loading);
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!user && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (user && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [user, loading, segments, router]);

  return null;
}

// ---- Root Layout ----
export default function RootLayout() {
  const loadSession = useAuthStore((s) => s.loadSession);
  const initTheme = useThemeStore((s) => s.initFromStorage);
  const { colors: themeColors } = useAppTheme();

  useEffect(() => {
    initTheme();
    loadSession();
  }, [initTheme, loadSession]);

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthGate />
        <OfflineBanner />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: themeColors.surface },
            headerTintColor: themeColors.text,
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="(auth)/login" options={{ headerShown: false }} />
          <Stack.Screen name="(auth)/signup" options={{ headerShown: false }} />
          <Stack.Screen name="item/[id]" options={{ title: 'Details' }} />
          <Stack.Screen
            name="profile/edit"
            options={{
              title: 'Edit Profile',
              presentation: 'modal',
              headerShown: true,
            }}
          />
        </Stack>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

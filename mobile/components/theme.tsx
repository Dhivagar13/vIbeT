import { createContext, useContext, type ReactNode } from 'react';
import { useColorScheme, Platform, StatusBar } from 'react-native';
import { useThemeStore } from '../stores/themeStore';

// ---- Light Palette ----
const light = {
  primary: '#7C3AED',
  primaryLight: '#A78BFA',
  primaryTint: 'rgba(124, 58, 237, 0.08)',
  primaryDark: '#6D28D9',
  accent: '#C084FC',
  secondary: '#F472B6',
  lilac: '#C4B5FD',
  cyan: '#38BDF8',
  peach: '#FDBA74',
  softPink: '#F472B6',
  softBlue: '#818CF8',
  success: '#10B981',
  successLight: '#ECFDF5',
  warning: '#F59E0B',
  warningLight: '#FFFBEB',
  error: '#F43F5E',
  errorLight: '#FFF1F2',
  info: '#0EA5E9',
  infoLight: '#F0F9FF',
  background: '#F8F7FC',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  text: '#1E1B4B',
  textSecondary: '#6B7280',
  textTertiary: '#9CA3AF',
  textInverse: '#FFFFFF',
  border: 'rgba(124, 58, 237, 0.08)',
  borderLight: 'rgba(124, 58, 237, 0.04)',
  divider: 'rgba(124, 58, 237, 0.06)',
  skeleton: '#EFEBFA',
  overlay: 'rgba(30, 27, 75, 0.35)',
  auroraLight: ['#FDFBFE', '#F5F0FD', '#FBF8FE', '#F6F1FD'] as const,
  auroraDark: ['#0B081A', '#130E2E', '#0D1527', '#1A0B22'] as const,
  // Neumorphism
  neumorphHighlight: 'rgba(255, 255, 255, 0.95)',
  neumorphShadow: 'rgba(124, 58, 237, 0.08)',
  neumorphBorder: 'rgba(255, 255, 255, 0.85)',
  // Glass morphism
  glassLight: 'rgba(255, 255, 255, 0.72)',
  glassDark: 'rgba(20, 16, 38, 0.65)',
  glassBorderLight: 'rgba(255, 255, 255, 0.85)',
  glassBorderDark: 'rgba(167, 139, 250, 0.2)',
  // Liquid glass
  liquidLight: 'rgba(255, 255, 255, 0.55)',
  liquidDark: 'rgba(20, 16, 38, 0.5)',
  liquidSheenLight: 'rgba(255, 255, 255, 0.8)',
  liquidSheenDark: 'rgba(196, 181, 253, 0.2)',
};

// ---- Dark Palette ----
const dark = {
  primary: '#A78BFA',
  primaryLight: '#C4B5FD',
  primaryTint: 'rgba(167, 139, 250, 0.12)',
  primaryDark: '#8B5CF6',
  accent: '#C084FC',
  secondary: '#F472B6',
  lilac: '#C4B5FD',
  cyan: '#38BDF8',
  peach: '#FDBA74',
  softPink: '#F472B6',
  softBlue: '#818CF8',
  success: '#34D399',
  successLight: '#064E3B',
  warning: '#FBBF24',
  warningLight: '#78350F',
  error: '#FB7185',
  errorLight: '#881337',
  info: '#38BDF8',
  infoLight: '#0C4A6E',
  background: '#090816',
  surface: '#141026',
  surfaceElevated: '#1E1838',
  text: '#F5F3FF',
  textSecondary: '#A78BFA',
  textTertiary: '#7C6F9E',
  textInverse: '#090816',
  border: 'rgba(167, 139, 250, 0.15)',
  borderLight: 'rgba(167, 139, 250, 0.08)',
  divider: 'rgba(167, 139, 250, 0.1)',
  skeleton: '#261F40',
  overlay: 'rgba(0, 0, 0, 0.65)',
  auroraLight: ['#FDFBFE', '#F5F0FD', '#FBF8FE', '#F6F1FD'] as const,
  auroraDark: ['#0B081A', '#130E2E', '#0D1527', '#1A0B22'] as const,
  // Neumorphism
  neumorphHighlight: 'rgba(255, 255, 255, 0.08)',
  neumorphShadow: 'rgba(0, 0, 0, 0.4)',
  neumorphBorder: 'rgba(167, 139, 250, 0.15)',
  // Glass morphism
  glassLight: 'rgba(255, 255, 255, 0.72)',
  glassDark: 'rgba(20, 16, 38, 0.65)',
  glassBorderLight: 'rgba(255, 255, 255, 0.85)',
  glassBorderDark: 'rgba(167, 139, 250, 0.2)',
  // Liquid glass
  liquidLight: 'rgba(255, 255, 255, 0.55)',
  liquidDark: 'rgba(20, 16, 38, 0.5)',
  liquidSheenLight: 'rgba(255, 255, 255, 0.8)',
  liquidSheenDark: 'rgba(196, 181, 253, 0.2)',
};

export type ThemeColors = typeof light;

// ---- Color utilities ----
export function withAlpha(hex: string, alpha: number): string {
  const clamped = Math.max(0, Math.min(1, alpha));
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${clamped})`;
}

// ---- Spacing ----
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
} as const;

// ---- Border Radius ----
export const radius = {
  sm: 8,
  md: 12,
  lg: 18,
  xl: 24,
  xxl: 32,
  full: 9999,
} as const;

// ---- Typography ----
export const typography = {
  title: { fontSize: 32, fontWeight: '700' as const, lineHeight: 40 },
  heading: { fontSize: 24, fontWeight: '700' as const, lineHeight: 32 },
  subtitle: { fontSize: 18, fontWeight: '600' as const, lineHeight: 26 },
  body: { fontSize: 16, fontWeight: '400' as const, lineHeight: 24 },
  bodyMedium: { fontSize: 16, fontWeight: '500' as const, lineHeight: 24 },
  caption: { fontSize: 13, fontWeight: '400' as const, lineHeight: 18 },
  captionMedium: { fontSize: 13, fontWeight: '500' as const, lineHeight: 18 },
  small: { fontSize: 11, fontWeight: '600' as const, lineHeight: 16 },
} as const;

// ---- Diffused Soft Shadows (ambient purple-tinted depth) ----
export const shadows = {
  sm: Platform.select({
    ios: { shadowColor: '#7C3AED', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 6 },
    android: { elevation: 1 },
    default: {},
  }),
  md: Platform.select({
    ios: { shadowColor: '#7C3AED', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.07, shadowRadius: 14 },
    android: { elevation: 3 },
    default: {},
  }),
  lg: Platform.select({
    ios: { shadowColor: '#7C3AED', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.09, shadowRadius: 22 },
    android: { elevation: 5 },
    default: {},
  }),
  xl: Platform.select({
    ios: { shadowColor: '#7C3AED', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.11, shadowRadius: 32 },
    android: { elevation: 8 },
    default: {},
  }),
  glow: (color = '#7C3AED', opacity = 0.38) =>
    Platform.select({
      ios: { shadowColor: color, shadowOffset: { width: 0, height: 4 }, shadowOpacity: opacity, shadowRadius: 12 },
      android: { elevation: 4 },
      default: {},
    }),
} as const;

// ---- Neumorphic Shadows (soft dual-layer, diffused highlights) ----
export const neumorphicShadows = {
  raised: (isDark: boolean) => Platform.select({
    ios: {
      shadowColor: isDark ? 'rgba(0,0,0,0.4)' : '#7C3AED',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: isDark ? 0.4 : 0.08,
      shadowRadius: 16,
    },
    android: { elevation: 3 },
    default: {},
  }),
  pressed: (isDark: boolean) => Platform.select({
    ios: {
      shadowColor: isDark ? 'rgba(0,0,0,0.5)' : '#7C3AED',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: isDark ? 0.3 : 0.05,
      shadowRadius: 6,
    },
    android: { elevation: 1 },
    default: {},
  }),
  inset: (isDark: boolean) => Platform.select({
    ios: {
      shadowColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.95)',
      shadowOffset: { width: 0, height: -2 },
      shadowOpacity: 0.8,
      shadowRadius: 6,
    },
    android: { elevation: 0 },
    default: {},
  }),
};

// ---- Role Colors (semantic mapping) ----
export const ROLE_COLOR: Record<string, keyof ThemeColors> = {
  admin: 'primary',
  faculty: 'success',
  student: 'info',
};

// ---- Theme Context ----
export const ThemeContext = createContext<{ colors: ThemeColors; isDark: boolean }>({
  colors: light,
  isDark: false,
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const preference = useThemeStore((s) => s.preference);

  const isDark =
    preference === 'dark' ||
    (preference === 'system' && systemScheme === 'dark');

  const colors = isDark ? dark : light;

  return (
    <ThemeContext.Provider value={{ colors, isDark }}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={isDark ? dark.background : light.background}
      />
      {children}
    </ThemeContext.Provider>
  );
}

// ---- Theme Hook ----
export function useAppTheme() {
  return useContext(ThemeContext);
}

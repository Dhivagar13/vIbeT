import { useColorScheme, Platform } from 'react-native';

// ---- Light Palette ----
const light = {
  primary: '#4F46E5',
  primaryLight: '#818CF8',
  primaryDark: '#3730A3',
  accent: '#8B5CF6',
  secondary: '#6366F1', // backward compat alias
  success: '#10B981',
  successLight: '#D1FAE5',
  warning: '#F59E0B',
  warningLight: '#FEF3C7',
  error: '#EF4444',
  errorLight: '#FEE2E2',
  info: '#0EA5E9',
  infoLight: '#E0F2FE',
  background: '#F9FAFB',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  text: '#111827',
  textSecondary: '#6B7280',
  textTertiary: '#9CA3AF',
  textInverse: '#FFFFFF',
  border: '#E5E7EB',
  borderLight: '#F3F4F6',
  divider: '#F3F4F6',
  skeleton: '#E5E7EB',
  overlay: 'rgba(0,0,0,0.5)',
  // Neumorphism
  neumorphHighlight: 'rgba(255,255,255,0.6)',
  neumorphShadow: 'rgba(0,0,0,0.15)',
  neumorphBorder: '#E5E7EB',
  // Glass morphism
  glassLight: 'rgba(255, 255, 255, 0.55)',
  glassDark: 'rgba(255, 255, 255, 0.09)',
  glassBorderLight: 'rgba(255, 255, 255, 0.6)',
  glassBorderDark: 'rgba(255, 255, 255, 0.18)',
  // Liquid glass
  liquidLight: 'rgba(255, 255, 255, 0.35)',
  liquidDark: 'rgba(255, 255, 255, 0.06)',
  liquidSheenLight: 'rgba(255, 255, 255, 0.5)',
  liquidSheenDark: 'rgba(255, 255, 255, 0.16)',
};

// ---- Dark Palette ----
const dark = {
  primary: '#818CF8',
  primaryLight: '#A5B4FC',
  primaryDark: '#6366F1',
  accent: '#A78BFA',
  secondary: '#818CF8', // backward compat alias
  success: '#34D399',
  successLight: '#064E3B',
  warning: '#FBBF24',
  warningLight: '#78350F',
  error: '#F87171',
  errorLight: '#7F1D1D',
  info: '#38BDF8',
  infoLight: '#0C4A6E',
  background: '#020617',
  surface: '#0F172A',
  surfaceElevated: '#1E293B',
  text: '#F8FAFC',
  textSecondary: '#94A3B8',
  textTertiary: '#64748B',
  textInverse: '#0F172A',
  border: '#1E293B',
  borderLight: '#334155',
  divider: '#1E293B',
  skeleton: '#334155',
  overlay: 'rgba(0,0,0,0.7)',
  // Neumorphism
  neumorphHighlight: 'rgba(255,255,255,0.1)',
  neumorphShadow: 'rgba(0,0,0,0.3)',
  neumorphBorder: '#334155',
  // Glass morphism
  glassLight: 'rgba(255, 255, 255, 0.55)',
  glassDark: 'rgba(255, 255, 255, 0.09)',
  glassBorderLight: 'rgba(255, 255, 255, 0.6)',
  glassBorderDark: 'rgba(255, 255, 255, 0.18)',
  // Liquid glass
  liquidLight: 'rgba(255, 255, 255, 0.35)',
  liquidDark: 'rgba(255, 255, 255, 0.06)',
  liquidSheenLight: 'rgba(255, 255, 255, 0.5)',
  liquidSheenDark: 'rgba(255, 255, 255, 0.16)',
};

export type ThemeColors = typeof light;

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
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  xxl: 24,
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

// ---- Shadows (platform-specific) ----
export const shadows = {
  sm: Platform.select({
    ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2 },
    android: { elevation: 1 },
    default: {},
  }),
  md: Platform.select({
    ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 4 },
    android: { elevation: 3 },
    default: {},
  }),
  lg: Platform.select({
    ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 8 },
    android: { elevation: 6 },
    default: {},
  }),
  xl: Platform.select({
    ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 16 },
    android: { elevation: 12 },
    default: {},
  }),
} as const;

// ---- Neumorphic Shadows (dual-layer, platform-aware) ----
export const neumorphicShadows = {
  raised: (isDark: boolean) => Platform.select({
    ios: {
      shadowColor: isDark ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.1)',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 1,
      shadowRadius: 12,
    },
    android: { elevation: 6 },
    default: {},
  }),
  pressed: (isDark: boolean) => Platform.select({
    ios: {
      shadowColor: isDark ? 'rgba(0,0,0,0.4)' : 'rgba(0,0,0,0.15)',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.5,
      shadowRadius: 6,
    },
    android: { elevation: 2 },
    default: {},
  }),
  inset: (isDark: boolean) => Platform.select({
    ios: {
      shadowColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.6)',
      shadowOffset: { width: 0, height: -2 },
      shadowOpacity: 0.5,
      shadowRadius: 4,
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

// ---- Theme Hook ----
export function useAppTheme() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  return { colors: isDark ? dark : light, isDark };
}

// ---- Default export (light) for backward compat ----
export const colors = light;
export { light, dark };
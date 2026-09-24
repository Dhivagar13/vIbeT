import { View, StyleSheet, type ViewStyle, type StyleProp } from 'react-native';
import { BlurView } from 'expo-blur';
import { useAppTheme, radius } from './theme';

interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  intensity?: number;
  blurTint?: 'light' | 'dark';
  radius?: 'sm' | 'md' | 'lg' | 'xl' | number;
}

type RadiusKey = 'sm' | 'md' | 'lg' | 'xl';

function resolveRadius(r?: GlassCardProps['radius']): number {
  if (typeof r === 'number') return r;
  if (!r) return radius.xl;
  return radius[r as RadiusKey];
}

export function GlassCard({
  children,
  style,
  intensity = 40,
  blurTint,
  radius: customRadius,
}: GlassCardProps) {
  const { colors, isDark } = useAppTheme();
  const borderRadius = resolveRadius(customRadius);
  const tint = blurTint ?? (isDark ? 'dark' : 'light');

  return (
    <View
      style={[
        styles.card,
        {
          borderRadius,
          backgroundColor: isDark ? colors.glassDark : colors.glassLight,
          borderColor: isDark ? colors.glassBorderDark : colors.glassBorderLight,
          borderTopColor: isDark ? 'rgba(255, 255, 255, 0.22)' : 'rgba(255, 255, 255, 0.95)',
          borderBottomColor: isDark ? 'rgba(0, 0, 0, 0.3)' : 'rgba(124, 58, 237, 0.12)',
          shadowColor: isDark ? '#000000' : '#7C3AED',
          shadowOpacity: isDark ? 0.35 : 0.08,
          shadowRadius: 18,
          shadowOffset: { width: 0, height: 6 },
          elevation: isDark ? 5 : 2,
        },
        style,
      ]}
    >
      <BlurView intensity={intensity} tint={tint} style={StyleSheet.absoluteFill} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    overflow: 'hidden',
  },
});

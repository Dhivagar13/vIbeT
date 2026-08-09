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
  if (!r) return radius.lg;
  return radius[r as RadiusKey];
}

export function GlassCard({
  children,
  style,
  intensity = 25,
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
          shadowColor: '#000',
          shadowOpacity: isDark ? 0.35 : 0.08,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 6 },
          elevation: isDark ? 6 : 3,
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

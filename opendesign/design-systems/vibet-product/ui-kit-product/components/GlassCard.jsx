import React from 'react';
import { View, StyleSheet, BlurView, type ViewStyle, type StyleProp } from 'react-native';

interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  intensity?: number;
  blurTint?: 'light' | 'dark';
  radius?: 'sm' | 'md' | 'lg' | 'xl' | number;
}

const RADIUS_MAP = {
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
} as const;

function resolveRadius(r?: GlassCardProps['radius']): number {
  if (typeof r === 'number') return r;
  if (!r) return 12; // radius.lg
  return RADIUS_MAP[r as keyof typeof RADIUS_MAP];
}

export function GlassCard({
  children,
  style,
  intensity = 25,
  blurTint,
  radius: customRadius,
}: GlassCardProps) {
  // In real usage, these come from theme context:
  // const { colors, isDark } = useAppTheme();
  // For showcase, we use CSS variables via style prop
  const borderRadius = resolveRadius(customRadius);
  const tint = blurTint ?? 'light'; // Would be: isDark ? 'dark' : 'light'

  return (
    <View
      style={[
        styles.card,
        {
          borderRadius,
          // backgroundColor: isDark ? colors.glassDark : colors.glassLight,
          // borderColor: isDark ? colors.glassBorderDark : colors.glassBorderLight,
          // These would be set via theme context in real app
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

export default GlassCard;
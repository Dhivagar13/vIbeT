import React from 'react';
import { View, StyleSheet, BlurView, LinearGradient, type ViewStyle, type StyleProp } from 'react-native';

interface LiquidGlassViewProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  tint?: 'light' | 'dark';
  radius?: 'sm' | 'md' | 'lg' | 'xl' | number;
}

const RADIUS_MAP = {
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
} as const;

function resolveRadius(r?: LiquidGlassViewProps['radius']): number {
  if (typeof r === 'number') return r;
  if (!r) return 16; // radius.xl
  return RADIUS_MAP[r as keyof typeof RADIUS_MAP];
}

export function LiquidGlassView({
  children,
  style,
  tint,
  radius: customRadius,
}: LiquidGlassViewProps) {
  const borderRadius = resolveRadius(customRadius);
  const blurTint = tint ?? 'light'; // Would be: isDark ? 'dark' : 'light'
  const isDark = false; // Would come from theme context

  return (
    <View
      style={[
        styles.container,
        {
          borderRadius,
          // backgroundColor: isDark ? colors.liquidDark : colors.liquidLight,
          // borderColor: isDark ? colors.glassBorderDark : colors.glassBorderLight,
        },
        style,
      ]}
    >
      <BlurView intensity={55} tint={blurTint} style={StyleSheet.absoluteFill} />
      <LinearGradient
        colors={[
          isDark ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.5)',
          'transparent'
        ]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    overflow: 'hidden',
  },
});

export default LiquidGlassView;
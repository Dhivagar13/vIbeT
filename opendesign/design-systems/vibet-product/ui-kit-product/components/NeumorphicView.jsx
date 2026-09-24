import React, { useMemo } from 'react';
import { View, StyleSheet, type ViewStyle } from 'react-native';

interface NeumorphicViewProps {
  children: React.ReactNode;
  style?: ViewStyle;
  pressed?: boolean;
  variant?: 'raised' | 'pressed' | 'inset';
  radius?: 'sm' | 'md' | 'lg' | 'xl' | number;
}

const RADIUS_MAP = {
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
} as const;

function resolveRadius(r?: NeumorphicViewProps['radius']): number {
  if (typeof r === 'number') return r;
  if (!r) return 8; // radius.md
  return RADIUS_MAP[r as keyof typeof RADIUS_MAP];
}

// Neumorphic shadow styles (light theme defaults)
const NEUMORPHIC_SHADOWS = {
  raised: {
    light: {
      shadowColor: 'rgba(0,0,0,0.1)',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 1,
      shadowRadius: 12,
    },
    dark: {
      shadowColor: 'rgba(0,0,0,0.3)',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 1,
      shadowRadius: 12,
    },
  },
  pressed: {
    light: {
      shadowColor: 'rgba(0,0,0,0.15)',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.5,
      shadowRadius: 6,
    },
    dark: {
      shadowColor: 'rgba(0,0,0,0.4)',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.5,
      shadowRadius: 6,
    },
  },
  inset: {
    light: {
      shadowColor: 'rgba(255,255,255,0.6)',
      shadowOffset: { width: 0, height: -2 },
      shadowOpacity: 0.5,
      shadowRadius: 4,
    },
    dark: {
      shadowColor: 'rgba(255,255,255,0.1)',
      shadowOffset: { width: 0, height: -2 },
      shadowOpacity: 0.5,
      shadowRadius: 4,
    },
  },
};

export function NeumorphicView({
  children,
  style,
  pressed = false,
  variant = 'raised',
  radius: customRadius,
}: NeumorphicViewProps) {
  const isDark = false; // Would come from theme context
  const effectiveVariant = pressed ? 'pressed' : variant;
  const shadowStyle = useMemo(
    () => NEUMORPHIC_SHADOWS[effectiveVariant][isDark ? 'dark' : 'light'],
    [effectiveVariant, isDark]
  );
  const borderRadius = useMemo(() => resolveRadius(customRadius), [customRadius]);

  return (
    <View
      style={[
        styles.neumorphic,
        {
          // backgroundColor: colors.surface,
          // borderColor: colors.neumorphBorder,
          borderRadius,
        },
        shadowStyle,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  neumorphic: {
    borderWidth: 1,
    overflow: 'hidden',
  },
});

export default NeumorphicView;
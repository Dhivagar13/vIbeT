import { useMemo } from 'react';
import { View, StyleSheet, type ViewStyle } from 'react-native';
import { useAppTheme } from './theme';
import { radius, neumorphicShadows } from './theme';

interface NeumorphicViewProps {
  children: React.ReactNode;
  style?: ViewStyle;
  pressed?: boolean;
  variant?: 'raised' | 'pressed' | 'inset';
  radius?: 'sm' | 'md' | 'lg' | 'xl' | number;
}

type RadiusKey = 'sm' | 'md' | 'lg' | 'xl';

function resolveRadius(r?: NeumorphicViewProps['radius']): number {
  if (typeof r === 'number') return r;
  if (!r) return radius.xl;
  return radius[r as RadiusKey];
}

export function NeumorphicView({
  children,
  style,
  pressed = false,
  variant = 'raised',
  radius: customRadius,
}: NeumorphicViewProps) {
  const { colors, isDark } = useAppTheme();

  const effectiveVariant = pressed ? 'pressed' : variant;
  const shadowStyle = useMemo(
    () => neumorphicShadows[effectiveVariant](isDark),
    [effectiveVariant, isDark],
  );
  const borderRadius = useMemo(() => resolveRadius(customRadius), [customRadius]);

  return (
    <View
      style={[
        styles.neumorphic,
        {
          backgroundColor: colors.surface,
          borderColor: isDark ? colors.neumorphBorder : 'rgba(255, 255, 255, 0.95)',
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

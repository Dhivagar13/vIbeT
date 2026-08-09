import { View, StyleSheet, type ViewStyle, type StyleProp } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppTheme, radius } from './theme';

interface LiquidGlassViewProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  tint?: 'light' | 'dark';
  radius?: 'sm' | 'md' | 'lg' | 'xl' | number;
}

type RadiusKey = 'sm' | 'md' | 'lg' | 'xl';

function resolveRadius(r?: LiquidGlassViewProps['radius']): number {
  if (typeof r === 'number') return r;
  if (!r) return radius.xl;
  return radius[r as RadiusKey];
}

export function LiquidGlassView({
  children,
  style,
  tint,
  radius: customRadius,
}: LiquidGlassViewProps) {
  const { colors, isDark } = useAppTheme();
  const borderRadius = resolveRadius(customRadius);
  const blurTint = tint ?? (isDark ? 'dark' : 'light');

  return (
    <View
      style={[
        styles.container,
        {
          borderRadius,
          backgroundColor: isDark ? colors.liquidDark : colors.liquidLight,
          borderColor: isDark ? colors.glassBorderDark : colors.glassBorderLight,
        },
        style,
      ]}
    >
      <BlurView intensity={55} tint={blurTint} style={StyleSheet.absoluteFill} />
      <LinearGradient
        colors={[isDark ? colors.liquidSheenDark : colors.liquidSheenLight, 'transparent']}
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
import { useEffect } from 'react';
import { View, Text, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, Easing } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppTheme } from './theme';
import { spacing, radius, typography } from './theme';

interface ProgressBarProps {
  value: number; // 0 - 100 (or up to max)
  max?: number;
  label?: string;
  showPercentage?: boolean;
  height?: number;
  color?: string;
  gradientColors?: readonly [string, string, ...string[]];
  trackColor?: string;
  style?: StyleProp<ViewStyle>;
  animated?: boolean;
}

export function ProgressBar({
  value,
  max = 100,
  label,
  showPercentage = false,
  height = 8,
  color,
  gradientColors,
  trackColor,
  style,
  animated = true,
}: ProgressBarProps) {
  const { colors, isDark } = useAppTheme();
  const clamped = Math.max(0, Math.min(max, value));
  const percentage = Math.round((clamped / (max || 1)) * 100);

  const progress = useSharedValue(0);

  useEffect(() => {
    if (animated) {
      progress.value = withTiming(percentage, {
        duration: 500,
        easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      });
    } else {
      progress.value = percentage;
    }
  }, [percentage, animated]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      width: `${progress.value}%`,
    };
  });

  const barColor = color || colors.primary;
  const bgTrack = trackColor || (isDark ? colors.borderLight : 'rgba(124, 58, 237, 0.06)');

  return (
    <View style={[styles.container, style]}>
      {(label || showPercentage) && (
        <View style={styles.labelRow}>
          {label ? (
            <Text style={[typography.captionMedium, { color: colors.text }]}>
              {label}
            </Text>
          ) : <View />}
          {showPercentage && (
            <Text style={[typography.captionMedium, { color: colors.textSecondary }]}>
              {percentage}%
            </Text>
          )}
        </View>
      )}

      <View
        style={[
          styles.track,
          {
            height,
            borderRadius: radius.full,
            backgroundColor: bgTrack,
            borderWidth: 0.5,
            borderColor: isDark ? colors.border : 'rgba(124, 58, 237, 0.08)',
          },
        ]}
      >
        <Animated.View
          style={[
            styles.fill,
            {
              height,
              borderRadius: radius.full,
              backgroundColor: gradientColors ? 'transparent' : barColor,
            },
            animatedStyle,
          ]}
        >
          {gradientColors && (
            <LinearGradient
              colors={gradientColors}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[StyleSheet.absoluteFill, { borderRadius: radius.full }]}
            />
          )}
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  track: {
    width: '100%',
    overflow: 'hidden',
  },
  fill: {
    overflow: 'hidden',
  },
});

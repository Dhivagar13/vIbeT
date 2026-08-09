import { View, type ViewStyle, type DimensionValue } from 'react-native';
import Animated, { useAnimatedStyle, withRepeat, withTiming, useSharedValue } from 'react-native-reanimated';
import { useEffect } from 'react';
import { useAppTheme } from '../app/_layout';
import { radius } from './theme';

interface SkeletonLoaderProps {
  width?: DimensionValue;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export function SkeletonLoader({
  width = '100%',
  height = 16,
  borderRadius = radius.sm,
  style,
}: SkeletonLoaderProps) {
  const { colors } = useAppTheme();
  const opacity = useSharedValue(0.4);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(1, { duration: 800 }),
      -1,
      true,
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: colors.skeleton,
        },
        animatedStyle,
        style,
      ]}
    />
  );
}

// ---- Card Skeleton ----
export function CardSkeleton({ style }: { style?: ViewStyle }) {
  return (
    <View style={[{ gap: 8 }, style]}>
      <SkeletonLoader height={14} width="70%" />
      <SkeletonLoader height={12} width="40%" />
      <SkeletonLoader height={12} width="55%" />
    </View>
  );
}

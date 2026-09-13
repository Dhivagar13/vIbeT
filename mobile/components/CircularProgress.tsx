import { View, Text, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { useAppTheme } from './theme';
import { typography } from './theme';

interface CircularProgressProps {
  value: number; // 0 - 100
  max?: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  showPercentage?: boolean;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function CircularProgress({
  value,
  max = 100,
  size = 72,
  strokeWidth = 6,
  color,
  trackColor,
  showPercentage = true,
  children,
  style,
}: CircularProgressProps) {
  const { colors } = useAppTheme();
  const clamped = Math.max(0, Math.min(max, value));
  const percentage = Math.round((clamped / (max || 1)) * 100);

  const activeColor = color || colors.primary;
  const bgTrack = trackColor || colors.borderLight;

  // Degrees: 0 to 360
  const totalDeg = Math.min(360, (percentage / 100) * 360);
  const firstHalfDeg = Math.min(180, totalDeg);
  const secondHalfDeg = Math.max(0, totalDeg - 180);

  const radius = size / 2;
  const innerSize = size - strokeWidth * 2;

  return (
    <View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
      {/* Background Track Ring */}
      <View
        style={{
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: radius,
          borderWidth: strokeWidth,
          borderColor: bgTrack,
        }}
      />

      {/* Progress Half 1 (0 to 180 deg) */}
      <View
        style={{
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: radius,
          overflow: 'hidden',
        }}
      >
        <View
          style={{
            position: 'absolute',
            width: size,
            height: size,
            borderRadius: radius,
            borderWidth: strokeWidth,
            borderColor: activeColor,
            borderBottomColor: 'transparent',
            borderLeftColor: 'transparent',
            transform: [{ rotate: `${-45 + firstHalfDeg}deg` }],
          }}
        />
      </View>

      {/* Progress Half 2 (181 to 360 deg) */}
      {secondHalfDeg > 0 && (
        <View
          style={{
            position: 'absolute',
            width: size,
            height: size,
            borderRadius: radius,
            overflow: 'hidden',
          }}
        >
          <View
            style={{
              position: 'absolute',
              width: size,
              height: size,
              borderRadius: radius,
              borderWidth: strokeWidth,
              borderColor: activeColor,
              borderTopColor: 'transparent',
              borderRightColor: 'transparent',
              transform: [{ rotate: `${-45 + secondHalfDeg}deg` }],
            }}
          />
        </View>
      )}

      {/* Inner Center Circle */}
      <View
        style={{
          width: innerSize,
          height: innerSize,
          borderRadius: innerSize / 2,
          backgroundColor: colors.surface,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {children ? (
          children
        ) : showPercentage ? (
          <Text
            style={[
              typography.captionMedium,
              { color: colors.text, fontWeight: '700', fontSize: size * 0.22 },
            ]}
          >
            {percentage}%
          </Text>
        ) : null}
      </View>
    </View>
  );
}

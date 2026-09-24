import { Text, TouchableOpacity, type ViewStyle } from 'react-native';
import { useAppTheme } from './theme';
import { spacing, radius, typography, neumorphicShadows } from './theme';

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  style?: ViewStyle;
}

export function Chip({ label, selected, onPress, style }: ChipProps) {
  const { colors, isDark } = useAppTheme();

  return (
    <TouchableOpacity
      style={[
        {
          backgroundColor: selected
            ? colors.primary
            : isDark
            ? 'rgba(20, 16, 38, 0.68)'
            : 'rgba(255, 255, 255, 0.82)',
          borderColor: selected
            ? 'rgba(255, 255, 255, 0.22)'
            : isDark
            ? colors.glassBorderDark
            : 'rgba(124, 58, 237, 0.12)',
          borderTopColor: selected
            ? 'rgba(255, 255, 255, 0.6)'
            : isDark
            ? 'rgba(255, 255, 255, 0.16)'
            : 'rgba(255, 255, 255, 0.95)',
          borderBottomColor: selected
            ? 'rgba(0, 0, 0, 0.22)'
            : isDark
            ? 'rgba(0, 0, 0, 0.25)'
            : 'rgba(124, 58, 237, 0.08)',
          borderWidth: 1,
          paddingHorizontal: spacing.lg,
          paddingVertical: spacing.xs + 3,
          borderRadius: radius.full,
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: selected ? 3 : 2 },
          shadowOpacity: selected ? 0.38 : isDark ? 0.2 : 0.06,
          shadowRadius: selected ? 8 : 4,
          elevation: selected ? 3 : 1,
        },
        selected ? neumorphicShadows.pressed(isDark) : neumorphicShadows.raised(isDark),
        style,
      ]}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={0.75}
    >
      <Text
        style={[
          typography.captionMedium,
          {
            color: selected ? colors.textInverse : colors.text,
            fontWeight: selected ? '600' : '500',
          },
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

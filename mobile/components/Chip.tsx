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
          backgroundColor: selected ? colors.primary : colors.surface,
          borderColor: selected ? colors.primary : colors.border,
          borderWidth: 1,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.xs + 2,
          borderRadius: radius.full,
        },
        selected ? neumorphicShadows.pressed(isDark) : neumorphicShadows.raised(isDark),
        style,
      ]}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={0.7}
    >
      <Text
        style={[
          typography.captionMedium,
          { color: selected ? colors.textInverse : colors.text },
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

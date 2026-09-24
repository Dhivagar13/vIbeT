import { Text, type TextStyle } from 'react-native';
import { useAppTheme } from './theme';
import { spacing, radius, typography, withAlpha } from './theme';

interface BadgeProps {
  label: string;
  color?: string;
  style?: TextStyle;
  solid?: boolean;
}

export function Badge({ label, color, style, solid = false }: BadgeProps) {
  const { colors, isDark } = useAppTheme();
  const tint = color || colors.primary;

  return (
    <Text
      style={[
        {
          backgroundColor: solid ? tint : withAlpha(tint, isDark ? 0.25 : 0.12),
          color: solid ? colors.textInverse : tint,
          borderColor: solid ? 'transparent' : withAlpha(tint, isDark ? 0.35 : 0.2),
          borderWidth: solid ? 0 : 1,
          paddingHorizontal: spacing.sm + 2,
          paddingVertical: 2,
          borderRadius: radius.full,
          ...typography.small,
          fontWeight: '600',
          overflow: 'hidden',
        },
        style,
      ]}
    >
      {label}
    </Text>
  );
}

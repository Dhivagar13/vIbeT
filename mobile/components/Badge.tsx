import { Text, type TextStyle } from 'react-native';
import { useAppTheme } from '../app/_layout';
import { spacing, radius, typography } from './theme';

interface BadgeProps {
  label: string;
  color?: string;
  style?: TextStyle;
}

export function Badge({ label, color, style }: BadgeProps) {
  const { colors } = useAppTheme();
  const bg = color || colors.primaryLight;

  return (
    <Text
      style={[
        {
          backgroundColor: bg,
          color: colors.textInverse,
          paddingHorizontal: spacing.sm,
          paddingVertical: 2,
          borderRadius: radius.sm,
          ...typography.small,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      {label}
    </Text>
  );
}

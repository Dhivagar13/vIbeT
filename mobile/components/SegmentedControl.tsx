import { View, Text, TouchableOpacity, StyleSheet, type ViewStyle } from 'react-native';
import { useAppTheme } from '../app/_layout';
import { spacing, radius, typography } from './theme';

interface SegmentedControlProps {
  options: string[];
  selected: string;
  onSelect: (value: string) => void;
  style?: ViewStyle;
}

export function SegmentedControl({ options, selected, onSelect, style }: SegmentedControlProps) {
  const { colors } = useAppTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.border }, style]}>
      {options.map((option) => {
        const isActive = option === selected;
        return (
          <TouchableOpacity
            key={option}
            style={[
              styles.option,
              isActive && { backgroundColor: colors.primary },
            ]}
            onPress={() => onSelect(option)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.optionText,
                typography.bodyMedium,
                { color: isActive ? colors.textInverse : colors.text },
              ]}
            >
              {option}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: radius.md,
    padding: 3,
    gap: 2,
  },
  option: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm - 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionText: {
    textTransform: 'capitalize',
  },
});

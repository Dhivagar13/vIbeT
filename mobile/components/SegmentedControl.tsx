import { Ionicons } from '@expo/vector-icons';
import { View, Text, TouchableOpacity, StyleSheet, type ViewStyle } from 'react-native';
import { useAppTheme } from './theme';
import { spacing, radius, typography } from './theme';

export type SegmentedOption =
  | string
  | {
      value: string;
      label: string;
      icon?: keyof typeof Ionicons.glyphMap;
    };

interface SegmentedControlProps {
  options: readonly SegmentedOption[] | SegmentedOption[];
  selected: string;
  onSelect: (value: string) => void;
  style?: ViewStyle;
}

export function SegmentedControl({ options, selected, onSelect, style }: SegmentedControlProps) {
  const { colors, isDark } = useAppTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isDark ? 'rgba(20, 16, 38, 0.72)' : 'rgba(245, 243, 251, 0.92)',
          borderColor: isDark ? colors.glassBorderDark : 'rgba(124, 58, 237, 0.1)',
          borderTopColor: isDark ? 'rgba(255, 255, 255, 0.18)' : 'rgba(255, 255, 255, 0.95)',
          borderBottomColor: isDark ? 'rgba(0, 0, 0, 0.3)' : 'rgba(124, 58, 237, 0.12)',
        },
        style,
      ]}
    >
      {options.map((option) => {
        const value = typeof option === 'string' ? option : option.value;
        const label = typeof option === 'string' ? option : option.label;
        const icon = typeof option === 'string' ? undefined : option.icon;
        const isActive = value === selected;
        return (
          <TouchableOpacity
            key={value}
            style={[
              styles.option,
              isActive && [
                styles.activeOption,
                {
                  backgroundColor: colors.primary,
                  shadowColor: colors.primary,
                },
              ],
            ]}
            onPress={() => onSelect(value)}
            activeOpacity={0.75}
          >
            {isActive && <View pointerEvents="none" style={styles.specularSheen} />}
            <View style={styles.optionContent}>
              {icon ? (
                <Ionicons
                  name={icon}
                  size={16}
                  color={isActive ? colors.textInverse : colors.textSecondary}
                  style={styles.optionIcon}
                />
              ) : null}
              <Text
                style={[
                  styles.optionText,
                  typography.bodyMedium,
                  {
                    color: isActive ? colors.textInverse : colors.textSecondary,
                    fontWeight: isActive ? '600' : '500',
                  },
                ]}
              >
                {label}
              </Text>
            </View>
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
    borderRadius: radius.full,
    padding: 4,
    gap: 3,
  },
  option: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  activeOption: {
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderTopColor: 'rgba(255, 255, 255, 0.55)',
    borderBottomColor: 'rgba(0, 0, 0, 0.2)',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.38,
    shadowRadius: 8,
    elevation: 3,
  },
  specularSheen: {
    position: 'absolute',
    top: 1,
    left: 8,
    right: 8,
    height: '42%',
    borderRadius: radius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionIcon: {
    marginRight: 6,
  },
  optionText: {
    textTransform: 'capitalize',
  },
});

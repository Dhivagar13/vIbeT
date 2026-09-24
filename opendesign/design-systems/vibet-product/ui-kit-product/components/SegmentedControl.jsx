import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, type ViewStyle } from 'react-native';

interface SegmentedControlProps {
  options: string[];
  selected: string;
  onSelect: (value: string) => void;
  style?: ViewStyle;
}

export function SegmentedControl({ options, selected, onSelect, style }: SegmentedControlProps) {
  return (
    <View style={[styles.container, { backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' }, style]}>
      {options.map((option) => {
        const isActive = option === selected;
        return (
          <TouchableOpacity
            key={option}
            style={[
              styles.option,
              isActive && { backgroundColor: 'var(--color-primary)' },
            ]}
            onPress={() => onSelect(option)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.optionText,
                { fontSize: 16, fontWeight: '500', lineHeight: 24 }, // bodyMedium
                { color: isActive ? 'var(--color-text-inverse)' : 'var(--color-text)' },
              ]}
            >
              {option.charAt(0).toUpperCase() + option.slice(1)}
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
    borderRadius: 8, // radius.md
    padding: 3,
    gap: 2,
  },
  option: {
    flex: 1,
    paddingVertical: 8, // space.sm
    borderRadius: 4, // radius.sm - 2
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionText: {
    textTransform: 'capitalize',
  },
});

export default SegmentedControl;
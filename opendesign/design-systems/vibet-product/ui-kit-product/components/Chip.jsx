import React from 'react';
import { Text, TouchableOpacity, StyleSheet, type ViewStyle } from 'react-native';

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  style?: ViewStyle;
}

export function Chip({ label, selected, onPress, style }: ChipProps) {
  const isDark = false; // Would come from theme context

  return (
    <TouchableOpacity
      style={[
        styles.chip,
        {
          backgroundColor: selected ? 'var(--color-primary)' : 'var(--color-surface)',
          borderColor: selected ? 'var(--color-primary)' : 'var(--color-border)',
        },
        selected
          ? {
              shadowColor: isDark ? 'rgba(0,0,0,0.4)' : 'rgba(0,0,0,0.15)',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.5,
              shadowRadius: 6,
              elevation: 2,
            }
          : {
              shadowColor: isDark ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.1)',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 1,
              shadowRadius: 12,
              elevation: 6,
            },
        style,
      ]}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={0.7}
    >
      <Text
        style={[
          styles.chipText,
          { color: selected ? 'var(--color-text-inverse)' : 'var(--color-text)' },
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderWidth: 1,
    paddingHorizontal: 12, // space.md
    paddingVertical: 10, // space.xs + 2
    borderRadius: 9999, // radius.full
  },
  chipText: {
    fontSize: 13, // caption
    fontWeight: '500',
    lineHeight: 18,
  },
});

export default Chip;
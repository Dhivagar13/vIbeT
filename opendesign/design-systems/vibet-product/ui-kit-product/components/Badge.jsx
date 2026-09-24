import React from 'react';
import { Text, StyleSheet, type TextStyle } from 'react-native';

interface BadgeProps {
  label: string;
  color?: string;
  style?: TextStyle;
}

export function Badge({ label, color, style }: BadgeProps) {
  return (
    <Text
      style={[
        styles.badge,
        { backgroundColor: color || 'var(--color-primary-light)' },
        style,
      ]}
    >
      {label}
    </Text>
  );
}

const styles = StyleSheet.create({
  badge: {
    color: 'var(--color-text-inverse)',
    paddingHorizontal: 8, // space.sm
    paddingVertical: 2,
    borderRadius: 6, // radius.sm
    fontSize: 11, // small
    fontWeight: '600',
    lineHeight: 16,
    overflow: 'hidden',
  },
});

export default Badge;
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface SectionHeaderProps {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: ViewStyle;
}

export function SectionHeader({ title, actionLabel, onAction, style }: SectionHeaderProps) {
  return (
    <View style={[{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }, style]}>
      <Text style={[{ fontSize: 18, fontWeight: '600', lineHeight: 26, color: 'var(--color-text)' }]}>{title}</Text>
      {actionLabel && onAction && (
        <TouchableOpacity onPress={onAction} style={styles.action}>
          <Text style={[{ fontSize: 13, fontWeight: '500', lineHeight: 18, color: 'var(--color-primary)' }]}>{actionLabel}</Text>
          <Ionicons name="chevron-forward" size={14} color="var(--color-primary)" />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4, // space.xs
  },
});

export default SectionHeader;
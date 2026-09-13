import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from './Button';

interface EmptyStateProps {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon = 'file-tray-outline', title, message, actionLabel, onAction }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <Ionicons name={icon} size={56} color="var(--color-text-tertiary)" />
      <Text style={[{ fontSize: 18, fontWeight: '600', lineHeight: 26, color: 'var(--color-text)', marginTop: 16, textAlign: 'center' }]}>
        {title}
      </Text>
      {message && (
        <Text style={[{ fontSize: 16, lineHeight: 24, color: 'var(--color-text-secondary)', marginTop: 8, textAlign: 'center' }]}>
          {message}
        </Text>
      )}
      {actionLabel && onAction && (
        <Button
          title={actionLabel}
          onPress={onAction}
          size="sm"
          icon="add"
          style={{ marginTop: 20 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 48, // space.huge
    paddingHorizontal: 24, // space.xxl
  },
});

export default EmptyState;
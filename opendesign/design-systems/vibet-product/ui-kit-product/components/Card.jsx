import React from 'react';
import { View, Text, Pressable, StyleSheet, type ViewStyle } from 'react-native';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  elevated?: boolean;
  glass?: boolean;
  onPress?: () => void;
}

export function Card({ children, style, elevated, glass, onPress }: CardProps) {
  const isDark = false; // Would come from theme context

  const content = (
    <View
      style={[
        styles.card,
        {
          backgroundColor: glass
            ? (isDark ? 'var(--color-glass-dark)' : 'var(--color-glass-light)')
            : 'var(--color-surface)',
          borderColor: glass
            ? (isDark ? 'var(--color-glass-border-dark)' : 'var(--color-glass-border-light)')
            : 'var(--color-border)',
        },
        elevated && {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.08,
          shadowRadius: 4,
          elevation: 3,
        },
        style,
      ]}
    >
      {children}
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [{ opacity: pressed ? 0.95 : 1 }]}
      >
        {content}
      </Pressable>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12, // radius.lg
    padding: 16, // space.lg
    borderWidth: 1,
  },
});

export default Card;
import React from 'react';
import { View, StyleSheet, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface ScreenProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export function Screen({ children, style }: ScreenProps) {
  const isDark = false; // Would come from theme context

  return (
    <View style={[styles.screen, { backgroundColor: isDark ? 'var(--color-background-dark)' : 'var(--color-background-light)' }, style]}>
      <LinearGradient
        colors={
          isDark
            ? ['#060D1F', '#0B1130', '#071410', '#150D1A']
            : ['#FDF2F8', '#FAE8FF', '#F3E8FF', '#FDF2F8']
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    padding: 16, // space.lg
  },
});

export default Screen;
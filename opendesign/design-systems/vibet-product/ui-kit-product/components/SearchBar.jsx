import React from 'react';
import { View, TextInput, StyleSheet, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  style?: ViewStyle;
}

export function SearchBar({ value, onChangeText, placeholder = 'Search...', style }: SearchBarProps) {
  return (
    <View
      style={[
        styles.container,
        { backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-border)' },
        style,
      ]}
    >
      <Ionicons name="search" size={20} color="var(--color-text-tertiary)" />
      <TextInput
        style={[styles.input, { color: 'var(--color-text)' }]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="var(--color-text-tertiary)"
        returnKeyType="search"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8, // radius.md
    paddingHorizontal: 12, // space.md
    paddingVertical: 10, // space.sm + 2
    gap: 8, // space.sm
  },
  input: {
    flex: 1,
    fontSize: 16,
    padding: 0,
  },
});

export default SearchBar;
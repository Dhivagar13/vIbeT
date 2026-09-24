import React from 'react';
import { View, Text, TextInput, StyleSheet, type ViewStyle, type TextStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface InputProps extends React.ComponentProps<typeof TextInput> {
  label?: string;
  error?: string;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  style?: ViewStyle;
}

export function Input({ label, error, leftIcon, style, ...props }: InputProps) {
  return (
    <View style={styles.inputWrap}>
      {label && <Text style={[styles.label, { color: 'var(--color-text)' }]}>{label}</Text>}
      <View
        style={[
          styles.inputContainer,
          {
            borderColor: error ? 'var(--color-error)' : 'var(--color-border)',
            backgroundColor: 'var(--color-surface)',
          },
        ]}
      >
        {leftIcon && (
          <Ionicons
            name={leftIcon}
            size={20}
            color="var(--color-text-tertiary)"
            style={styles.inputIcon}
          />
        )}
        <TextInput
          style={[
            styles.input,
            leftIcon ? { paddingLeft: 0 } : null,
            { color: 'var(--color-text)' },
            style,
          ]}
          placeholderTextColor="var(--color-text-tertiary)"
          {...props}
        />
      </View>
      {error && <Text style={[styles.error, { color: 'var(--color-error)' }]}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  inputWrap: { marginBottom: 16 }, // space.lg
  label: { fontSize: 16, fontWeight: '500', marginBottom: 4 }, // bodyMedium, space.xs
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8, // radius.md
  },
  inputIcon: { marginLeft: 12, marginRight: 8 }, // space.md, space.sm
  input: {
    flex: 1,
    paddingHorizontal: 12, // space.md
    paddingVertical: 14, // space.md + 2
    fontSize: 16,
  },
  error: { fontSize: 13, marginTop: 4 }, // caption, space.xs
});

export default Input;
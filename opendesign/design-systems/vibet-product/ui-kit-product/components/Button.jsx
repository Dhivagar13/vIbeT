import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, View, StyleSheet, type TouchableOpacityProps, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  neumorphic?: boolean;
  style?: ViewStyle;
}

const SIZE_STYLES = {
  sm: { paddingVertical: 6, paddingHorizontal: 12, minHeight: 36, fontSize: 14, iconSize: 16 },
  md: { paddingVertical: 12, paddingHorizontal: 16, minHeight: 48, fontSize: 16, iconSize: 20 },
  lg: { paddingVertical: 18, paddingHorizontal: 24, minHeight: 48, fontSize: 16, iconSize: 20 },
} as const;

const VARIANT_STYLES = {
  primary: { bg: 'var(--color-primary)', text: 'var(--color-text-inverse)', border: 'transparent', borderWidth: 0 },
  secondary: { bg: 'var(--color-surface)', text: 'var(--color-primary)', border: 'var(--color-border)', borderWidth: 1 },
  ghost: { bg: 'transparent', text: 'var(--color-primary)', border: 'transparent', borderWidth: 0 },
  danger: { bg: 'var(--color-error)', text: 'var(--color-text-inverse)', border: 'transparent', borderWidth: 0 },
} as const;

export function Button({
  title,
  variant = 'primary',
  size = 'md',
  loading,
  icon,
  disabled,
  style,
  neumorphic,
  ...props
}: ButtonProps) {
  const isDark = false; // Would come from theme context
  const { bg, text, border, borderWidth } = VARIANT_STYLES[variant];
  const sizeStyle = SIZE_STYLES[size];

  return (
    <TouchableOpacity
      style={[
        styles.btn,
        { backgroundColor: bg, borderColor: border, borderWidth },
        { paddingVertical: sizeStyle.paddingVertical, paddingHorizontal: sizeStyle.paddingHorizontal, minHeight: sizeStyle.minHeight },
        neumorphic && { 
          shadowColor: isDark ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.1)',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 1,
          shadowRadius: 12,
          elevation: 6,
        },
        { opacity: disabled || loading ? 0.5 : 1 },
        style,
      ]}
      disabled={disabled || loading}
      activeOpacity={0.7}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={text} size="small" />
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          {icon && <Ionicons name={icon} size={sizeStyle.iconSize} color={text} />}
          <Text style={[styles.btnText, { color: text, fontSize: sizeStyle.fontSize }]}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    borderRadius: 8, // radius.md
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: { fontWeight: '500' }, // bodyMedium weight
});

export default Button;
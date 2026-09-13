import React from 'react';
import { View, Text, Image, StyleSheet, type ViewStyle, type ImageStyle } from 'react-native';

interface AvatarProps {
  uri?: string | null;
  name?: string | null;
  size?: number;
  style?: ViewStyle;
}

export function Avatar({ uri, name, size = 40, style }: AvatarProps) {
  const fontSize = size * 0.4;
  const initial = (name || '?').charAt(0).toUpperCase();

  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={[
          styles.avatarImage,
          { width: size, height: size, borderRadius: size / 2 },
          style as ImageStyle,
        ]}
      />
    );
  }

  return (
    <View
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: 'var(--color-primary)' },
        style,
      ]}
    >
      <Text style={[styles.avatarText, { fontSize, color: 'var(--color-text-inverse)' }]}>
        {initial}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarImage: {
    // width/height/borderRadius set inline
  },
  avatarText: {
    fontWeight: '700',
  },
});

export default Avatar;
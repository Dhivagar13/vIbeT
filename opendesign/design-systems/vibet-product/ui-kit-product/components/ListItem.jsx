import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from './Avatar';

interface ListItemProps {
  title: string;
  subtitle?: string;
  avatar?: { uri?: string | null; name?: string | null };
  rightElement?: React.ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
}

export function ListItem({ title, subtitle, avatar, rightElement, onPress, style }: ListItemProps) {
  const content = (
    <View style={[styles.row, { borderBottomColor: 'var(--color-divider)' }, style]}>
      {avatar && (
        <Avatar uri={avatar.uri} name={avatar.name} size={40} style={styles.avatar} />
      )}
      <View style={styles.textContainer}>
        <Text style={[{ fontSize: 16, fontWeight: '500', lineHeight: 24, color: 'var(--color-text)' }]} numberOfLines={1}>{title}</Text>
        {subtitle && (
          <Text style={[{ fontSize: 13, lineHeight: 18, color: 'var(--color-text-secondary)' }]} numberOfLines={1}>{subtitle}</Text>
        )}
      </View>
      {rightElement || (onPress && (
        <Ionicons name="chevron-forward" size={18} color="var(--color-text-tertiary)" />
      ))}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.6}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12, // space.md
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  avatar: {
    marginRight: 12, // space.md
  },
  textContainer: {
    flex: 1,
    gap: 2,
  },
});

export default ListItem;
import { View, Text, TouchableOpacity, StyleSheet, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../app/_layout';
import { spacing, typography } from './theme';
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
  const { colors } = useAppTheme();

  const content = (
    <View style={[styles.row, { borderBottomColor: colors.divider }, style]}>
      {avatar && (
        <Avatar uri={avatar.uri} name={avatar.name} size={40} style={{ marginRight: spacing.md }} />
      )}
      <View style={styles.textContainer}>
        <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>{title}</Text>
        {subtitle && (
          <Text style={[typography.caption, { color: colors.textSecondary }]} numberOfLines={1}>{subtitle}</Text>
        )}
      </View>
      {rightElement || (onPress && (
        <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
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
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  textContainer: {
    flex: 1,
    gap: 2,
  },
});

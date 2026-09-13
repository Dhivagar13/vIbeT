import { View, Text, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from './theme';
import { spacing, typography } from './theme';
import { Button } from './ui';

interface ErrorStateProps {
  icon?: keyof typeof Ionicons.glyphMap;
  title?: string;
  message?: string;
  retryLabel?: string;
  onRetry?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function ErrorState({
  icon = 'alert-circle-outline',
  title = 'Something went wrong',
  message = 'An unexpected error occurred. Please try again.',
  retryLabel = 'Try again',
  onRetry,
  secondaryActionLabel,
  onSecondaryAction,
  style,
}: ErrorStateProps) {
  const { colors } = useAppTheme();

  return (
    <View style={[styles.container, style]}>
      <View
        style={[
          styles.iconCircle,
          {
            backgroundColor: colors.errorLight,
          },
        ]}
      >
        <Ionicons name={icon} size={36} color={colors.error} />
      </View>
      <Text
        style={[
          typography.subtitle,
          { color: colors.text, marginTop: spacing.lg, textAlign: 'center' },
        ]}
      >
        {title}
      </Text>
      {message ? (
        <Text
          style={[
            typography.body,
            { color: colors.textSecondary, marginTop: spacing.sm, textAlign: 'center' },
          ]}
        >
          {message}
        </Text>
      ) : null}
      <View style={styles.buttonRow}>
        {onRetry ? (
          <Button
            title={retryLabel}
            onPress={onRetry}
            size="sm"
            icon="refresh"
            style={{ minWidth: 120 }}
          />
        ) : null}
        {secondaryActionLabel && onSecondaryAction ? (
          <Button
            title={secondaryActionLabel}
            onPress={onSecondaryAction}
            variant="secondary"
            size="sm"
            style={{ minWidth: 100 }}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.huge,
    paddingHorizontal: spacing.xxl,
  },
  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.xl,
  },
});

import { useAuthStore } from '../stores/authStore';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../app/_layout';
import { spacing, typography } from './theme';

interface RequireRoleProps {
  roles: string[];
  children: React.ReactNode;
}

export function RequireRole({ roles, children }: RequireRoleProps) {
  const profile = useAuthStore((s) => s.profile);
  const { colors } = useAppTheme();

  if (!profile || !roles.includes(profile.role)) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Ionicons name="lock-closed-outline" size={48} color={colors.textTertiary} />
        <Text style={[typography.subtitle, { color: colors.textSecondary, marginTop: spacing.lg }]}>
          Access Denied
        </Text>
        <Text style={[typography.body, { color: colors.textTertiary, marginTop: spacing.sm, textAlign: 'center' }]}>
          You don't have permission to view this page.
        </Text>
      </View>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xxxl,
  },
});

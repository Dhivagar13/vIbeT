import { useAuthStore } from '../stores/authStore';
import { View, Text, StyleSheet } from 'react-native';

interface RequireRoleProps {
  roles: string[];
  children: React.ReactNode;
}

export function RequireRole({ roles, children }: RequireRoleProps) {
  const profile = useAuthStore((s) => s.profile);

  if (!profile || !roles.includes(profile.role)) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>Access denied</Text>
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
    padding: 32,
  },
  text: {
    fontSize: 16,
    color: '#6B7280',
  },
});

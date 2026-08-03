import { FlatList, Text, Alert, View, StyleSheet } from 'react-native';
import { useAdminUsers, useUpdateUserRole } from '../../hooks/admin';
import { RequireRole } from '../../components/RequireRole';
import { Screen, Card, Button } from '../../components/ui';
import { colors, ROLE_COLOR } from '../../components/theme';

export default function AdminScreen() {
  return (
    <RequireRole roles={['admin']}>
      <AdminContent />
    </RequireRole>
  );
}

function AdminContent() {
  const { users, loading, error, refetch } = useAdminUsers();
  const { updateRole } = useUpdateUserRole();

  const handleRoleChange = (userId: string, currentRole: string) => {
    const roles = ['student', 'faculty', 'admin'];
    const next = roles[(roles.indexOf(currentRole) + 1) % roles.length];
    Alert.alert('Change Role', `Set role to "${next}"?`, [
      { text: 'Cancel' },
      {
        text: 'Confirm',
        onPress: async () => {
          try {
            await updateRole(userId, next);
            refetch();
          } catch {
            Alert.alert('Error', 'Failed to update role');
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <Screen>
        <Text style={{ textAlign: 'center', color: colors.textSecondary, marginTop: 40 }}>
          Loading...
        </Text>
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen>
        <Text style={{ color: colors.error, textAlign: 'center', marginTop: 40 }}>{error}</Text>
      </Screen>
    );
  }

  return (
    <Screen>
      <Text style={styles.heading}>Users</Text>
      <FlatList
        data={users}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const roleKey = ROLE_COLOR[item.role] || 'secondary';
          const badgeColor = colors[roleKey] || colors.secondary;
          return (
            <Card style={styles.card}>
              <Text style={styles.name}>{item.full_name || item.username || 'Unnamed'}</Text>
              <Text style={styles.email}>{item.email}</Text>
              <View style={styles.row}>
                <View style={[styles.roleBadge, { backgroundColor: badgeColor }]}>
                  <Text style={styles.roleBadgeText}>{item.role}</Text>
                </View>
                <Button
                  title="Change"
                  variant="secondary"
                  onPress={() => handleRoleChange(item.id, item.role)}
                  style={styles.changeBtn}
                />
              </View>
            </Card>
          );
        }}
        ListEmptyComponent={
          <Text style={{ color: colors.textSecondary }}>No users found</Text>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { fontSize: 20, fontWeight: '700', marginBottom: 16, color: colors.text },
  card: { marginBottom: 12 },
  name: { fontWeight: '600', fontSize: 15, color: colors.text },
  email: { color: colors.textSecondary, fontSize: 13 },
  row: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 10 },
  roleBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  roleBadgeText: { color: '#FFFFFF', fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
  changeBtn: { paddingVertical: 4, paddingHorizontal: 12 },
});

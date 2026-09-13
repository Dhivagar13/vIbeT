import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAdminUser, useUpdateUserRole, useDepartments } from '../../../hooks/admin';
import { adminExtendedApi } from '../../../lib/api';
import { RequireRole } from '../../../components/RequireRole';
import { Screen, Card, Button } from '../../../components/ui';
import { Avatar } from '../../../components/Avatar';
import { Badge } from '../../../components/Badge';
import { useAppTheme } from '../../../components/theme';
import { spacing, typography } from '../../../components/theme';

export default function AdminUserDetailScreen() {
  return (
    <RequireRole roles={['admin']}>
      <AdminUserDetailContent />
    </RequireRole>
  );
}

function AdminUserDetailContent() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, profile, loading, error, refetch } = useAdminUser(id ?? null);
  const { updateRole, loading: roleLoading } = useUpdateUserRole();
  const { departments } = useDepartments();
  const [deleting, setDeleting] = useState(false);

  const deptName = profile?.department_id
    ? departments.find((d) => d.id === profile.department_id)?.name ?? profile.department_id
    : null;

  const handleRoleChange = (nextRole: string) => {
    if (!user) return;
    Alert.alert('Change Role', `Set role to "${nextRole}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Confirm',
        onPress: async () => {
          try {
            await updateRole(user.id, nextRole);
            refetch();
          } catch {
            Alert.alert('Error', 'Failed to update role');
          }
        },
      },
    ]);
  };

  const handleDelete = () => {
    if (!user) return;
    Alert.alert('Delete User', `Delete "${user.full_name || user.username || user.email}"? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            setDeleting(true);
            await adminExtendedApi.deleteUser(user.id);
            router.back();
          } catch {
            Alert.alert('Error', 'Failed to delete user');
          } finally {
            setDeleting(false);
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <Screen style={styles.centered}>
        <Text style={[typography.body, { color: colors.textSecondary }]}>Loading...</Text>
      </Screen>
    );
  }

  if (error || !user) {
    return (
      <Screen style={styles.centered}>
        <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
        <Text style={[typography.body, { color: colors.error, marginTop: spacing.md, textAlign: 'center' }]}>
          {error ?? 'User not found'}
        </Text>
        <Button title="Retry" variant="secondary" size="sm" onPress={refetch} style={{ marginTop: spacing.lg }} />
      </Screen>
    );
  }

  const roleColor =
    user.role === 'admin' ? colors.primary
    : user.role === 'faculty' ? colors.success
    : colors.info;

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: spacing.lg, paddingBottom: spacing.xxl }}>
        <Card style={styles.headerCard}>
          <View style={styles.headerRow}>
            <Avatar uri={profile?.avatar_url} name={user.full_name || user.username} size={72} />
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={[typography.subtitle, { color: colors.text }]}>{user.full_name || user.username || 'Unnamed'}</Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]} numberOfLines={1}>{user.email || (profile as unknown as { email?: string })?.email || '-'}</Text>
              <Badge label={user.role} color={roleColor} style={{ alignSelf: 'flex-start', marginTop: 4 }} />
            </View>
          </View>
        </Card>

        <Card style={styles.infoCard}>
          <Text style={[typography.bodyMedium, { color: colors.text, marginBottom: spacing.md }]}>Details</Text>
          <View style={styles.detailRow}>
            <Ionicons name="mail-outline" size={18} color={colors.textTertiary} />
            <Text style={[typography.body, { color: colors.textSecondary, flex: 1 }]}>{user.email || '-'}</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="business-outline" size={18} color={colors.textTertiary} />
            <Text style={[typography.body, { color: colors.textSecondary, flex: 1 }]}>{deptName ?? 'No department'}</Text>
          </View>
          {profile?.roll_number ? (
            <View style={styles.detailRow}>
              <Ionicons name="id-card-outline" size={18} color={colors.textTertiary} />
              <Text style={[typography.body, { color: colors.textSecondary, flex: 1 }]}>{profile.roll_number}</Text>
            </View>
          ) : null}
          {profile?.year ? (
            <View style={styles.detailRow}>
              <Ionicons name="calendar-outline" size={18} color={colors.textTertiary} />
              <Text style={[typography.body, { color: colors.textSecondary, flex: 1 }]}>Year {profile.year}{profile.semester ? ` - Sem ${profile.semester}` : ''}</Text>
            </View>
          ) : null}
          <View style={styles.detailRow}>
            <Ionicons name="time-outline" size={18} color={colors.textTertiary} />
            <Text style={[typography.caption, { color: colors.textTertiary, flex: 1 }]}>Joined {new Date(user.created_at).toLocaleDateString()}</Text>
          </View>
          {profile?.bio ? (
            <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.md }]}>{profile.bio}</Text>
          ) : null}
        </Card>

        <Card style={styles.actionsCard}>
          <Text style={[typography.bodyMedium, { color: colors.text, marginBottom: spacing.md }]}>Role</Text>
          <View style={styles.roleRow}>
            {(['student', 'faculty', 'admin'] as const).map((r) => (
              <Button
                key={r}
                title={r}
                variant={user.role === r ? 'primary' : 'secondary'}
                size="sm"
                loading={roleLoading && user.role !== r}
                onPress={() => handleRoleChange(r)}
                style={{ flex: 1 }}
              />
            ))}
          </View>
        </Card>

        <Card style={styles.dangerCard}>
          <Text style={[typography.bodyMedium, { color: colors.error, marginBottom: spacing.sm }]}>Danger Zone</Text>
          <Text style={[typography.caption, { color: colors.textSecondary, marginBottom: spacing.md }]}>Deleting a user cannot be undone.</Text>
          <Button title="Delete User" variant="danger" icon="trash-outline" loading={deleting} onPress={handleDelete} />
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: { justifyContent: 'center', alignItems: 'center' },
  headerCard: { padding: spacing.xl },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  infoCard: { gap: 0 },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.sm },
  actionsCard: {},
  roleRow: { flexDirection: 'row', gap: spacing.sm },
  dangerCard: { borderColor: '#FECACA', borderWidth: 1 },
});

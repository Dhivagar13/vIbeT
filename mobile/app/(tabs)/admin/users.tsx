import { useState, useMemo } from 'react';
import {
  FlatList,
  Text,
  View,
  Alert,
  Modal,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { hrefs } from '../../../lib/routing';
import { Ionicons } from '@expo/vector-icons';
import { useAdminUsers, useUpdateUserRole, useDepartments } from '../../../hooks/admin';
import { adminExtendedApi } from '../../../lib/api';
import { RequireRole } from '../../../components/RequireRole';
import { Screen, Card, Button, Input } from '../../../components/ui';
import { Avatar } from '../../../components/Avatar';
import { Badge } from '../../../components/Badge';
import { Chip } from '../../../components/Chip';
import { EmptyState } from '../../../components/EmptyState';
import { SectionHeader } from '../../../components/SectionHeader';
import { SearchBar } from '../../../components/SearchBar';
import { CardSkeleton } from '../../../components/SkeletonLoader';
import { useAppTheme } from '../../../components/theme';
import { spacing, typography } from '../../../components/theme';

export default function UsersScreen() {
  return (
    <RequireRole roles={['admin']}>
      <UsersContent />
    </RequireRole>
  );
}

function UsersContent() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const { users, loading, error, refetch } = useAdminUsers();
  const { updateRole, loading: roleLoading } = useUpdateUserRole();
  const { departments } = useDepartments();
  const [search, setSearch] = useState('');
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [selectedDeptId, setSelectedDeptId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const filtered = useMemo(() => {
    if (!search.trim()) return users;
    const q = search.toLowerCase();
    return users.filter(
      (u) =>
        u.full_name?.toLowerCase().includes(q) ||
        u.username?.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q),
    );
  }, [users, search]);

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

  const handleDelete = (userId: string, name: string) => {
    Alert.alert('Delete User', `Are you sure you want to delete "${name}"? This cannot be undone.`, [
      { text: 'Cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await adminExtendedApi.deleteUser(userId);
            refetch();
          } catch {
            Alert.alert('Error', 'Failed to delete user');
          }
        },
      },
    ]);
  };

  const handlePasswordReset = (userId: string, name: string) => {
    Alert.prompt?.(
      'Reset Password',
      `Enter new password for "${name}":`,
      async (newPassword) => {
        if (!newPassword || newPassword.length < 6) {
          Alert.alert('Error', 'Password must be at least 6 characters');
          return;
        }
        try {
          await adminExtendedApi.resetPassword(userId, newPassword);
          Alert.alert('Success', 'Password has been reset');
        } catch {
          Alert.alert('Error', 'Failed to reset password');
        }
      },
    );
  };

  const handleCreateStaff = async () => {
    if (!staffName.trim() || !staffEmail.trim() || !staffPassword.trim()) {
      Alert.alert('Error', 'Name, email, and password are required');
      return;
    }
    if (staffPassword.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }
    try {
      setCreating(true);
      await adminExtendedApi.createStaff({
        full_name: staffName.trim(),
        email: staffEmail.trim(),
        password: staffPassword,
        department_id: selectedDeptId ?? undefined,
      });
      Alert.alert('Success', 'Staff account created');
      setCreateModalVisible(false);
      setStaffName('');
      setStaffEmail('');
      setStaffPassword('');
      setSelectedDeptId(null);
      refetch();
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to create staff');
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <Screen>
        <SectionHeader title="All Users" />
        <View style={styles.skeletonList}>
          {[1, 2, 3].map((i) => (
            <Card key={i} style={styles.skeletonCard}>
              <View style={styles.skeletonRow}>
                <View style={[styles.skeletonAvatar, { backgroundColor: colors.skeleton }]} />
                <CardSkeleton style={{ flex: 1 }} />
              </View>
            </Card>
          ))}
        </View>
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen style={styles.centered}>
        <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
        <Text style={[typography.body, { color: colors.error, marginTop: spacing.md, textAlign: 'center' }]}>
          {error}
        </Text>
        <Button title="Retry" variant="secondary" size="sm" onPress={refetch} style={{ marginTop: spacing.lg }} />
      </Screen>
    );
  }

  return (
    <Screen>
      <SectionHeader title={`All Users (${users.length})`} />

      <Button
        title="Create Staff"
        icon="person-add"
        onPress={() => setCreateModalVisible(true)}
        style={styles.createBtn}
      />

      <SearchBar
        value={search}
        onChangeText={setSearch}
        placeholder="Search users..."
        style={{ marginBottom: spacing.lg }}
      />

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        style={{ flex: 1 }}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const roleBadgeColor =
            item.role === 'admin' ? colors.primary
            : item.role === 'faculty' ? colors.success
            : colors.info;

          return (
            <Card style={styles.userCard} onPress={() => router.push(hrefs.adminUser(item.id))}>
              <View style={styles.userRow}>
                <Avatar name={item.full_name || item.username} size={40} />
                <View style={styles.userInfo}>
                  <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>
                    {item.full_name || item.username || 'Unnamed'}
                  </Text>
                  <Text style={[typography.caption, { color: colors.textSecondary }]} numberOfLines={1}>
                    {item.email}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
              </View>
              <View style={styles.userActions}>
                <Badge label={item.role} color={roleBadgeColor} />
                <View style={styles.actionButtons}>
                  <Button
                    title="Change Role"
                    variant="secondary"
                    size="sm"
                    loading={roleLoading}
                    onPress={() => handleRoleChange(item.id, item.role)}
                  />
                  <Button
                    title="Delete"
                    variant="ghost"
                    size="sm"
                    onPress={() => handleDelete(item.id, item.full_name || item.username || item.email)}
                  />
                </View>
              </View>
            </Card>
          );
        }}
        ListEmptyComponent={
          <EmptyState
            icon="people-outline"
            title="No users found"
            message={search ? 'Try a different search term' : 'There are no users to manage yet.'}
          />
        }
      />

      {/* Create Staff Modal */}
      <Modal visible={createModalVisible} animationType="slide" transparent>
        <View style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={[typography.subtitle, { color: colors.text, marginBottom: spacing.lg }]}>
                Create Staff Account
              </Text>

              <Input
                label="Full Name"
                value={staffName}
                onChangeText={setStaffName}
                placeholder="Enter full name"
                leftIcon="person"
              />

              <Input
                label="Email"
                value={staffEmail}
                onChangeText={setStaffEmail}
                placeholder="Enter email"
                leftIcon="mail"
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <Input
                label="Password"
                value={staffPassword}
                onChangeText={setStaffPassword}
                placeholder="Min 6 characters"
                leftIcon="lock-closed"
                secureTextEntry
              />

              {departments.length > 0 && (
                <View style={{ marginBottom: spacing.lg }}>
                  <Text style={[typography.bodyMedium, { color: colors.text, marginBottom: spacing.sm }]}>
                    Department (optional)
                  </Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ gap: spacing.sm }}>
                    {departments.map((dept) => (
                      <Chip
                        key={dept.id}
                        label={dept.name}
                        selected={selectedDeptId === dept.id}
                        onPress={() => setSelectedDeptId(selectedDeptId === dept.id ? null : dept.id)}
                        style={{ marginRight: spacing.sm }}
                      />
                    ))}
                  </ScrollView>
                </View>
              )}

              <View style={styles.modalActions}>
                <Button
                  title="Cancel"
                  variant="secondary"
                  onPress={() => {
                    setCreateModalVisible(false);
                    setStaffName('');
                    setStaffEmail('');
                    setStaffPassword('');
                    setSelectedDeptId(null);
                  }}
                  style={{ flex: 1 }}
                />
                <Button
                  title="Create"
                  onPress={handleCreateStaff}
                  loading={creating}
                  style={{ flex: 1 }}
                />
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  createBtn: {
    marginBottom: spacing.lg,
  },
  skeletonList: {
    gap: spacing.md,
  },
  skeletonCard: {
    marginBottom: 0,
  },
  skeletonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  skeletonAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  listContent: {
    gap: spacing.md,
  },
  userCard: {
    gap: spacing.md,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  userInfo: {
    flex: 1,
    gap: 2,
  },
  userActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: spacing.xxl,
    maxHeight: '85%',
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
});

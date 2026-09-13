import { useState, useMemo } from 'react';
import { FlatList, Text, View, Alert, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAdminUsers, useUpdateUserRole } from '../../hooks/admin';
import { adminApi } from '../../lib/api';
import { RequireRole } from '../../components/RequireRole';
import { Screen, Card, Button } from '../../components/ui';
import { Badge } from '../../components/Badge';
import { Chip } from '../../components/Chip';
import { EmptyState } from '../../components/EmptyState';
import { SectionHeader } from '../../components/SectionHeader';
import { SearchBar } from '../../components/SearchBar';
import { CardSkeleton } from '../../components/SkeletonLoader';
import { useAppTheme } from '../../components/theme';
import { spacing, typography } from '../../components/theme';

const ALL_ROLES = ['student', 'faculty', 'admin'] as const;
const ROLE_PERMISSIONS: Record<string, string[]> = {
  student: ['View notes & papers', 'Take quizzes', 'Post doubts', 'View timetable', 'Submit assignments'],
  faculty: ['Manage announcements', 'Create notes/papers/quizzes', 'Answer doubts', 'Enter IAT marks', 'Publish grades', 'View student reports'],
  admin: ['Manage users & roles', 'Manage departments & subjects', 'Moderate content', 'View analytics', 'System settings'],
};

function roleColor(role: string, colors: ReturnType<typeof useAppTheme>['colors']) {
  switch (role) {
    case 'admin': return colors.primary;
    case 'faculty': return colors.success;
    case 'student': return colors.info;
    default: return colors.textSecondary;
  }
}

export default function AdminRolesScreen() {
  return (
    <RequireRole roles={['admin']}>
      <RolesContent />
    </RequireRole>
  );
}

function RolesContent() {
  const { colors } = useAppTheme();
  const { users, loading, error, refetch } = useAdminUsers();
  const { updateRole, loading: updating } = useUpdateUserRole();
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState<string>('All');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkRole, setBulkRole] = useState<string>('faculty');

  const filtered = useMemo(() => {
    let list = users;
    if (filterRole !== 'All') list = list.filter((u) => u.role === filterRole);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((u) => (u.full_name?.toLowerCase().includes(q) ?? false) || (u.username?.toLowerCase().includes(q) ?? false) || u.email.toLowerCase().includes(q));
    }
    return list;
  }, [users, filterRole, search]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filtered.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(filtered.map((u) => u.id)));
  };

  const handleBulkUpdate = () => {
    if (selectedIds.size === 0) {
      Alert.alert('Error', 'Select at least one user');
      return;
    }
    Alert.alert('Bulk Role Update', `Change ${selectedIds.size} user(s) to "${bulkRole}"?`, [
      { text: 'Cancel' },
      {
        text: 'Confirm',
        onPress: async () => {
          try {
            for (const id of selectedIds) {
              await adminApi.updateRole(id, bulkRole);
            }
            setSelectedIds(new Set());
            refetch();
          } catch {
            Alert.alert('Error', 'Bulk update failed');
          }
        },
      },
    ]);
  };

  const handleSingleRoleChange = (userId: string, currentRole: string) => {
    const idx = (ALL_ROLES as readonly string[]).indexOf(currentRole);
    const next = ALL_ROLES[(idx + 1) % ALL_ROLES.length];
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

  const counts = useMemo(() => {
    const c: Record<string, number> = { All: users.length };
    for (const r of ALL_ROLES) c[r] = users.filter((u) => u.role === r).length;
    return c;
  }, [users]);

  if (loading) {
    return (
      <Screen>
        <SectionHeader title="Role Management" />
        <View style={styles.skeletonList}>
          {[1, 2, 3].map((i) => (
            <Card key={i} style={styles.skeletonCard}>
              <CardSkeleton />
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
        <Text style={[typography.body, { color: colors.error, marginTop: spacing.md, textAlign: 'center' }]}>{error}</Text>
        <Button title="Retry" variant="secondary" size="sm" onPress={refetch} style={{ marginTop: spacing.lg }} />
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: spacing.xxl }}>
        <SectionHeader title="Permissions" />
        <View style={{ gap: spacing.md, marginBottom: spacing.xl }}>
          {ALL_ROLES.map((role) => (
            <Card key={role} style={styles.permCard}>
              <View style={styles.permHeader}>
                <Badge label={role} color={roleColor(role, colors)} />
                <Text style={[typography.caption, { color: colors.textTertiary }]}>{counts[role] ?? 0} users</Text>
              </View>
              <View style={{ gap: 4, marginTop: spacing.sm }}>
                {ROLE_PERMISSIONS[role].map((p) => (
                  <View key={p} style={styles.permRow}>
                    <Ionicons name="checkmark-circle" size={14} color={roleColor(role, colors)} />
                    <Text style={[typography.caption, { color: colors.textSecondary, flex: 1 }]}>{p}</Text>
                  </View>
                ))}
              </View>
            </Card>
          ))}
        </View>

        <SectionHeader title={`Users (${filtered.length})`} />

        <SearchBar value={search} onChangeText={setSearch} placeholder="Search users..." style={{ marginBottom: spacing.md }} />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.md }}>
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            {['All', ...ALL_ROLES].map((r) => (
              <Chip
                key={r}
                label={r === 'All' ? `All (${counts.All})` : `${r} (${counts[r] ?? 0})`}
                selected={filterRole === r}
                onPress={() => setFilterRole(r)}
              />
            ))}
          </View>
        </ScrollView>

        {filtered.length > 0 && (
          <Card style={styles.bulkCard}>
            <View style={styles.bulkRow}>
              <TouchableOpacity onPress={toggleSelectAll} style={styles.selectAllBtn}>
                <Ionicons name={selectedIds.size === filtered.length ? 'checkbox' : 'square-outline'} size={20} color={colors.primary} />
                <Text style={[typography.captionMedium, { color: colors.text }]}>Select all ({selectedIds.size})</Text>
              </TouchableOpacity>
            </View>
            {selectedIds.size > 0 && (
              <View style={styles.bulkActions}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                    {ALL_ROLES.map((r) => (
                      <Chip key={r} label={r} selected={bulkRole === r} onPress={() => setBulkRole(r)} />
                    ))}
                  </View>
                </ScrollView>
                <Button title={`Set to ${bulkRole}`} size="sm" onPress={handleBulkUpdate} loading={updating} style={{ marginTop: spacing.sm }} />
              </View>
            )}
          </Card>
        )}

        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => {
            const selected = selectedIds.has(item.id);
            return (
              <Card style={styles.userCard}>
                <View style={styles.userRow}>
                  <TouchableOpacity onPress={() => toggleSelect(item.id)} style={styles.checkbox}>
                    <Ionicons name={selected ? 'checkbox' : 'square-outline'} size={22} color={selected ? colors.primary : colors.textTertiary} />
                  </TouchableOpacity>
                  <View style={{ flex: 1 }}>
                    <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>{item.full_name || item.username || 'Unnamed'}</Text>
                    <Text style={[typography.caption, { color: colors.textSecondary }]} numberOfLines={1}>{item.email}</Text>
                  </View>
                  <Badge label={item.role} color={roleColor(item.role, colors)} />
                </View>
                <View style={styles.userActions}>
                  <Button title="Cycle Role" variant="secondary" size="sm" onPress={() => handleSingleRoleChange(item.id, item.role)} />
                  <Text style={[typography.caption, { color: colors.textTertiary }]}>{new Date(item.created_at).toLocaleDateString()}</Text>
                </View>
              </Card>
            );
          }}
          ListEmptyComponent={<EmptyState icon="shield-outline" title="No users" message="No users match the current filter." />}
        />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: { justifyContent: 'center', alignItems: 'center' },
  skeletonList: { gap: spacing.md },
  skeletonCard: { marginBottom: 0 },
  permCard: { gap: spacing.sm },
  permHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  permRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  bulkCard: { marginBottom: spacing.md, gap: spacing.md },
  bulkRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  selectAllBtn: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  bulkActions: { gap: spacing.sm },
  listContent: { gap: spacing.md },
  userCard: { gap: spacing.md },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  checkbox: { padding: spacing.xs },
  userActions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
